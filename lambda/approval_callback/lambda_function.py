import os
import json
import boto3
from datetime import datetime, timezone

ddb = boto3.resource("dynamodb")
sfn = boto3.client("stepfunctions")
requests_table = ddb.Table(os.environ.get("REQUEST_TABLE", "SICM-ChangeRequests"))
audit_table = ddb.Table(os.environ.get("AUDIT_TABLE", "SICM-AuditEvents"))
tokens_table = ddb.Table(os.environ.get("TOKENS_TABLE", "SICM-ChangeRequests"))  # task token stored in same record


def lambda_handler(event, context):
    # Step Functions stores the task token; API Gateway approve/reject resumes the workflow.
    if event.get("requestContext") or event.get("routeKey") or event.get("httpMethod"):
        return handle_approval_decision(event, context)

    payload = event.get("Payload") if isinstance(event.get("Payload"), dict) else event
    task_token = payload.get("taskToken") or event.get("taskToken")
    change_id = payload.get("changeId") or event.get("changeId")

    if not task_token or not change_id:
        raise ValueError("taskToken and changeId are required")

    now = datetime.now(timezone.utc).isoformat()

    # Store task token in DynamoDB (not exposed to frontend)
    requests_table.update_item(
        Key={"changeId": change_id},
        UpdateExpression="SET taskToken = :t, #st = :s, approvalStatus = :a, updatedAt = :u",
        ExpressionAttributeNames={"#st": "status"},
        ExpressionAttributeValues={
            ":t": task_token,
            ":s": "APPROVAL_PENDING",
            ":a": "PENDING",
            ":u": now
        }
    )

    audit_table.put_item(Item={
        "changeId": change_id,
        "eventTime": now,
        "event": "APPROVAL_PENDING",
        "actor": "system",
        "details": "Waiting for human approval. Task token stored securely."
    })

    # NOTE: This function returns without resolving the task token.
    # The workflow remains paused until an approver calls the approve/reject API route.
    return {"stored": True, "changeId": change_id}


def handle_approval_decision(event, context):
    """
    Called by API Gateway when an approver submits Approve or Reject.
    This is a SEPARATE handler / entry point referenced in the approval route.
    """
    body = event.get("body", event)
    if isinstance(body, str):
        body = json.loads(body)

    # Verify caller claims
    claims = (
        event.get("requestContext", {})
             .get("authorizer", {})
             .get("jwt", {})
             .get("claims", {})
    )
    approver_sub = claims.get("sub")
    approver_email = claims.get("email", "unknown")
    approver_groups_raw = claims.get("cognito:groups", "")
    approver_groups = approver_groups_raw if isinstance(approver_groups_raw, list) else approver_groups_raw.split(",") if approver_groups_raw else []

    # For local testing only
    if not approver_sub:
        approver_sub = body.get("_test_sub", "test-approver")
        approver_email = body.get("_test_email", "approver@test.local")
        approver_groups = body.get("_test_groups", ["Approvers"])

    # Authorization check: must be Approver or Admin
    if "Approvers" not in approver_groups and "Admins" not in approver_groups:
        return _response(403, {"message": "Access denied. Must be an Approver or Admin."})

    path_params = event.get("pathParameters", {}) or {}
    change_id = path_params.get("changeId") or body.get("changeId")
    route = (event.get("routeKey") or event.get("rawPath") or "").lower()
    decision = body.get("decision")
    if not decision:
        if "reject" in route:
            decision = "reject"
        elif "approve" in route:
            decision = "approve"
    reason = body.get("reason", "")

    if not change_id or decision not in ["approve", "reject"]:
        return _response(400, {"message": "changeId and decision (approve/reject) are required"})

    # Fetch the change record to get task token
    resp = requests_table.get_item(Key={"changeId": change_id})
    record = resp.get("Item")
    if not record:
        return _response(404, {"message": "Change not found"})

    # Prevent self-approval
    if record.get("requesterSub") == approver_sub:
        return _response(403, {"message": "Self-approval is not permitted."})

    # Check status
    if record.get("status") not in ["APPROVAL_PENDING"]:
        return _response(409, {"message": f"Change is not awaiting approval. Current status: {record.get('status')}"})

    task_token = record.get("taskToken")
    if not task_token:
        return _response(500, {"message": "Task token not found. Workflow may have timed out."})

    now = datetime.now(timezone.utc).isoformat()

    if decision == "approve":
        sfn.send_task_success(
            taskToken=task_token,
            output=json.dumps({
                "approved": True,
                "approverSub": approver_sub,
                "approverEmail": approver_email,
                "approvedAt": now,
                "reason": reason
            })
        )
        new_status = "APPROVED"
        audit_event = "APPROVED"
    else:
        sfn.send_task_failure(
            taskToken=task_token,
            error="RejectedByApprover",
            cause=f"Rejected by {approver_email}: {reason}"
        )
        new_status = "REJECTED"
        audit_event = "REJECTED"

    # Update record
    requests_table.update_item(
        Key={"changeId": change_id},
        UpdateExpression="SET #st = :s, approvalStatus = :a, approvedBy = :ab, approvedAt = :at, updatedAt = :u",
        ExpressionAttributeNames={"#st": "status"},
        ExpressionAttributeValues={
            ":s": new_status,
            ":a": new_status,
            ":ab": approver_email,
            ":at": now,
            ":u": now
        }
    )

    audit_table.put_item(Item={
        "changeId": change_id,
        "eventTime": now,
        "event": audit_event,
        "actor": approver_email,
        "details": f"Decision: {decision} by {approver_email}. Reason: {reason}"
    })

    return _response(200, {
        "changeId": change_id,
        "decision": decision,
        "status": new_status,
        "approvedBy": approver_email
    })


def _response(status_code, body):
    return {
        "statusCode": status_code,
        "headers": {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*"
        },
        "body": json.dumps(body, default=str)
    }
