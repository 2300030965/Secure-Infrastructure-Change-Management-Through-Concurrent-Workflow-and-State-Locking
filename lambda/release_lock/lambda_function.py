import os
import boto3
from botocore.exceptions import ClientError
from datetime import datetime, timezone

ddb = boto3.resource("dynamodb")
table = ddb.Table(os.environ.get("LOCK_TABLE", "SICM-Locks"))
audit_table = ddb.Table(os.environ.get("AUDIT_TABLE", "SICM-AuditEvents"))
requests_table = ddb.Table(os.environ.get("REQUEST_TABLE", "SICM-ChangeRequests"))


def lambda_handler(event, context):
    key = event["lockKey"]
    change_id = event["changeId"]
    now = datetime.now(timezone.utc)

    try:
        table.delete_item(
            Key={"lockKey": key},
            ConditionExpression="changeId = :c",
            ExpressionAttributeValues={":c": change_id}
        )

        # Write audit event
        try:
            audit_table.put_item(Item={
                "changeId": change_id,
                "eventTime": now.isoformat(),
                "event": "RELEASED",
                "actor": "system",
                "details": f"Lock released for key: {key}"
            })
        except Exception:
            pass

        try:
            requests_table.update_item(
                Key={"changeId": change_id},
                UpdateExpression="SET #st = :s, updatedAt = :u",
                ExpressionAttributeNames={"#st": "status"},
                ExpressionAttributeValues={":s": "COMPLETED", ":u": now.isoformat()},
            )
        except Exception:
            pass

        return {
            "released": True,
            "status": "RELEASED",
            "changeId": change_id,
            "lockKey": key,
            "releasedAt": now.isoformat()
        }

    except ClientError as e:
        if e.response["Error"]["Code"] == "ConditionalCheckFailedException":
            return {
                "released": False,
                "status": "OWNERSHIP_MISMATCH",
                "changeId": change_id,
                "lockKey": key,
                "message": "Lock is owned by a different changeId"
            }
        raise
