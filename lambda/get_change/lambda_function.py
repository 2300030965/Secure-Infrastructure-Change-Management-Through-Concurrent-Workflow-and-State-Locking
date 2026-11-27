import os
import json
from decimal import Decimal

import boto3
from boto3.dynamodb.conditions import Key

ddb = boto3.resource("dynamodb")
requests_table = ddb.Table(os.environ.get("REQUEST_TABLE", "SICM-ChangeRequests"))
audit_table = ddb.Table(os.environ.get("AUDIT_TABLE", "SICM-AuditEvents"))
locks_table = ddb.Table(os.environ.get("LOCK_TABLE", "SICM-Locks"))


def lambda_handler(event, context):
    # Extract caller claims
    claims = (
        event.get("requestContext", {})
             .get("authorizer", {})
             .get("jwt", {})
             .get("claims", {})
    )
    caller_sub = claims.get("sub")
    caller_groups_raw = claims.get("cognito:groups", "")
    caller_groups = caller_groups_raw if isinstance(caller_groups_raw, list) else caller_groups_raw.split(",") if caller_groups_raw else []

    # For local testing
    if not caller_sub:
        caller_sub = event.get("_test_sub")
        caller_groups = event.get("_test_groups", [])

    path_params = event.get("pathParameters", {}) or {}
    change_id = path_params.get("changeId") or event.get("changeId")
    route_key = event.get("routeKey") or ""
    if not change_id and "{changeId}" in route_key:
        change_id = (event.get("pathParameters") or {}).get("changeId")

    if change_id:
        return _get_single(change_id, caller_sub, caller_groups)
    else:
        return _list_changes(caller_sub, caller_groups)


def _get_single(change_id, caller_sub, caller_groups):
    resp = requests_table.get_item(Key={"changeId": change_id})
    item = resp.get("Item")
    if not item:
        return _response(404, {"message": "Change not found"})

    # Developers can only see their own; Admins/Approvers see all
    if "Admins" not in caller_groups and "Approvers" not in caller_groups:
        if item.get("requesterSub") != caller_sub:
            return _response(403, {"message": "Access denied"})

    # Fetch audit events
    audit_resp = audit_table.query(
        KeyConditionExpression=Key("changeId").eq(change_id)
    )
    item["auditEvents"] = audit_resp.get("Items", [])

    # Fetch lock status
    lock_resp = locks_table.get_item(Key={"lockKey": item.get("targetKey", "")})
    item["lockStatus"] = lock_resp.get("Item")

    return _response(200, _serialize(item))


def _list_changes(caller_sub, caller_groups):
    if "Admins" in caller_groups or "Approvers" in caller_groups:
        resp = requests_table.scan()
    else:
        resp = requests_table.scan(
            FilterExpression="requesterSub = :s",
            ExpressionAttributeValues={":s": caller_sub}
        )

    items = sorted(resp.get("Items", []), key=lambda x: x.get("createdAt", ""), reverse=True)
    return _response(200, {"changes": [_serialize(i) for i in items]})


def _conv(value):
    if isinstance(value, Decimal):
        return int(value) if value % 1 == 0 else float(value)
    if isinstance(value, dict):
        return {k: _conv(v) for k, v in value.items() if k != "taskToken"}
    if isinstance(value, list):
        return [_conv(v) for v in value]
    return value


def _serialize(item):
    return _conv(item)


def _response(status_code, body):
    return {
        "statusCode": status_code,
        "headers": {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*"
        },
        "body": json.dumps(body, default=str)
    }
