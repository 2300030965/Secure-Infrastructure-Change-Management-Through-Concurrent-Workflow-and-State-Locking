import os
import json
import boto3
from botocore.exceptions import ClientError
from datetime import datetime, timezone, timedelta

ddb = boto3.resource("dynamodb")
table = ddb.Table(os.environ.get("LOCK_TABLE", "SICM-Locks"))
audit_table = ddb.Table(os.environ.get("AUDIT_TABLE", "SICM-AuditEvents"))
requests_table = ddb.Table(os.environ.get("REQUEST_TABLE", "SICM-ChangeRequests"))
cw = boto3.client("cloudwatch")


def put_metric(metric_name, value, namespace="SICM/Concurrency"):
    try:
        cw.put_metric_data(
            Namespace=namespace,
            MetricData=[{
                "MetricName": metric_name,
                "Value": value,
                "Unit": "Count",
                "Timestamp": datetime.now(timezone.utc)
            }]
        )
    except Exception:
        pass  # metrics are best-effort


def lambda_handler(event, context):
    key = event["lockKey"]
    change_id = event["changeId"]
    owner = event["owner"]
    now = datetime.now(timezone.utc)
    expires = int((now + timedelta(minutes=30)).timestamp())

    try:
        table.put_item(
            Item={
                "lockKey": key,
                "changeId": change_id,
                "owner": owner,
                "status": "LOCKED",
                "acquiredAt": now.isoformat(),
                "leaseExpiresAt": expires,
                "heartbeatAt": now.isoformat()
            },
            ConditionExpression="attribute_not_exists(lockKey)"
        )

        # Write audit event
        try:
            audit_table.put_item(Item={
                "changeId": change_id,
                "eventTime": now.isoformat(),
                "event": "LOCK_ACQUIRED",
                "actor": owner,
                "details": f"Lock acquired for key: {key}"
            })
        except Exception:
            pass

        try:
            requests_table.update_item(
                Key={"changeId": change_id},
                UpdateExpression="SET #st = :s, updatedAt = :u",
                ExpressionAttributeNames={"#st": "status"},
                ExpressionAttributeValues={":s": "LOCK_ACQUIRED", ":u": now.isoformat()},
            )
        except Exception:
            pass

        put_metric("LockAcquired", 1)
        return {
            "acquired": True,
            "status": "LOCK_ACQUIRED",
            "changeId": change_id,
            "lockKey": key,
            "acquiredAt": now.isoformat()
        }

    except ClientError as e:
        if e.response["Error"]["Code"] == "ConditionalCheckFailedException":
            put_metric("LockConflict", 1)
            try:
                requests_table.update_item(
                    Key={"changeId": change_id},
                    UpdateExpression="SET #st = :s, updatedAt = :u",
                    ExpressionAttributeNames={"#st": "status"},
                    ExpressionAttributeValues={":s": "WAITING_FOR_LOCK", ":u": now.isoformat()},
                )
            except Exception:
                pass
            # Write audit event for waiting
            try:
                audit_table.put_item(Item={
                    "changeId": change_id,
                    "eventTime": now.isoformat(),
                    "event": "WAITING_FOR_LOCK",
                    "actor": owner,
                    "details": f"Lock contention on key: {key}"
                })
            except Exception:
                pass
            return {
                "acquired": False,
                "status": "WAITING_FOR_LOCK",
                "changeId": change_id,
                "lockKey": key
            }
        raise
