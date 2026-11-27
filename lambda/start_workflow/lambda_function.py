import os
import json
import uuid
import boto3
from datetime import datetime, timezone

ddb = boto3.resource("dynamodb")
sfn = boto3.client("stepfunctions")
requests_table = ddb.Table(os.environ.get("REQUEST_TABLE", "SICM-ChangeRequests"))
audit_table = ddb.Table(os.environ.get("AUDIT_TABLE", "SICM-AuditEvents"))
STATE_MACHINE_ARN = os.environ.get("STATE_MACHINE_ARN", "")


def _claims(event):
    claims = (
        event.get("requestContext", {})
        .get("authorizer", {})
        .get("jwt", {})
        .get("claims", {})
    )
    sub = claims.get("sub")
    email = claims.get("email", "unknown")
    groups_raw = claims.get("cognito:groups", "")
    groups = groups_raw if isinstance(groups_raw, list) else (
        [g for g in groups_raw.split(",") if g] if groups_raw else []
    )
    return sub, email, groups


def lambda_handler(event, context):
    body = event.get("body", event)
    if isinstance(body, str):
        body = json.loads(body) if body else {}

    required = ["environment", "resourceType", "action", "targetKey"]
    missing = [k for k in required if not body.get(k)]
    if missing:
        return _response(400, {"valid": False, "message": "Missing fields: " + ", ".join(missing)})

    if body["environment"] not in ["development", "production"]:
        return _response(400, {"valid": False, "message": "Invalid environment. Must be development or production."})

    requester_sub, requester_email, requester_groups = _claims(event)

    if not requester_sub:
        requester_sub = body.get("_test_sub")
        requester_email = body.get("_test_email", "test@local")
        requester_groups = body.get("_test_groups", ["Developers"])

    if not requester_sub:
        return _response(401, {"valid": False, "message": "Authenticated subject missing. Use a valid Cognito token."})

    if not requester_groups:
        requester_groups = ["Developers"]

    change_id = "CHG-" + str(uuid.uuid4())[:8].upper()
    now = datetime.now(timezone.utc).isoformat()

    item = {
        "changeId": change_id,
        "requesterSub": requester_sub,
        "requesterEmail": requester_email,
        "requesterGroup": ",".join(requester_groups),
        "environment": body["environment"],
        "resourceType": body["resourceType"],
        "action": body["action"],
        "targetKey": body["targetKey"],
        "description": body.get("description", ""),
        "status": "SUBMITTED",
        "createdAt": now,
        "updatedAt": now,
        "approvalStatus": "PENDING",
    }
    requests_table.put_item(Item=item)

    audit_table.put_item(Item={
        "changeId": change_id,
        "eventTime": now,
        "event": "SUBMITTED",
        "actor": requester_email,
        "details": f"Change request submitted by {requester_email} for {body['targetKey']}",
    })

    execution_arn = None
    if STATE_MACHINE_ARN:
        sf_input = {
            "changeId": change_id,
            "targetKey": body["targetKey"],
            "environment": body["environment"],
            "resourceType": body["resourceType"],
            "action": body["action"],
            "requesterSub": requester_sub,
            "requesterEmail": requester_email,
            "lockRetryCount": 0,
        }
        try:
            resp = sfn.start_execution(
                stateMachineArn=STATE_MACHINE_ARN,
                name=f"exec-{change_id}",
                input=json.dumps(sf_input),
            )
            execution_arn = resp["executionArn"]
            requests_table.update_item(
                Key={"changeId": change_id},
                UpdateExpression="SET executionArn = :e, #st = :s, updatedAt = :u",
                ExpressionAttributeNames={"#st": "status"},
                ExpressionAttributeValues={
                    ":e": execution_arn,
                    ":s": "VALIDATING",
                    ":u": datetime.now(timezone.utc).isoformat(),
                },
            )
        except Exception as ex:
            print(f"Failed to start Step Functions: {ex}")
            return _response(500, {
                "valid": False,
                "changeId": change_id,
                "message": f"Request saved but workflow failed to start: {ex}",
            })

    return _response(201, {
        "valid": True,
        "changeId": change_id,
        "status": "VALIDATING" if execution_arn else "SUBMITTED",
        "targetKey": body["targetKey"],
        "executionArn": execution_arn,
    })


def _response(status_code, body):
    return {
        "statusCode": status_code,
        "headers": {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
        },
        "body": json.dumps(body),
    }
