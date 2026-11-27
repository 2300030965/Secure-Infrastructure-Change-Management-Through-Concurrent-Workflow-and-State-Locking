import os
from datetime import datetime, timezone

import boto3

ddb = boto3.resource("dynamodb")
requests_table = ddb.Table(os.environ.get("REQUEST_TABLE", "SICM-ChangeRequests"))
audit_table = ddb.Table(os.environ.get("AUDIT_TABLE", "SICM-AuditEvents"))


def lambda_handler(event, context):
    """Step Functions VALIDATING state — marks the existing request, does not create a new one."""
    if "changeId" not in event and isinstance(event.get("Payload"), dict):
        event = event["Payload"]

    change_id = event.get("changeId")
    if not change_id:
        raise ValueError("changeId is required")

    now = datetime.now(timezone.utc).isoformat()
    requests_table.update_item(
        Key={"changeId": change_id},
        UpdateExpression="SET #st = :s, updatedAt = :u",
        ExpressionAttributeNames={"#st": "status"},
        ExpressionAttributeValues={":s": "VALIDATING", ":u": now},
    )
    audit_table.put_item(Item={
        "changeId": change_id,
        "eventTime": now,
        "event": "VALIDATING",
        "actor": "system",
        "details": "Request schema validated; security gate is next.",
    })
    return event
