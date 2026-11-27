#!/usr/bin/env python3
"""
SICM AWS Deployment Script
Creates S3, DynamoDB, IAM, Lambda, Step Functions, Cognito, API Gateway,
CodeBuild, CloudWatch dashboard, and writes frontend/src/config.js.

Usage:
  python deploy.py --suffix x7k2 --account-id 123456789012
"""

from __future__ import annotations

import argparse
import json
import os
import subprocess
import sys
import tempfile
import time
import zipfile
from pathlib import Path

REGION = "ap-south-1"
ROOT = Path(__file__).resolve().parent
TMP = Path(tempfile.gettempdir()) / "sicm-deploy"
TMP.mkdir(parents=True, exist_ok=True)


def run(cmd, check=True):
    printable = " ".join(cmd) if isinstance(cmd, list) else cmd
    print(f"\n>>> {printable[:400]}")
    result = subprocess.run(cmd, capture_output=True, text=True, shell=isinstance(cmd, str))
    if result.returncode != 0:
        err = (result.stderr or result.stdout or "").strip()
        if check:
            print(f"ERROR: {err[-2000:]}")
            raise RuntimeError(err)
        return result
    return result


def aws(args, check=True):
    result = run(["aws"] + args + ["--region", REGION, "--output", "json"], check=check)
    if result.returncode != 0:
        return ""
    return (result.stdout or "").strip()


def aws_ok(args):
    try:
        return aws(args, check=True)
    except RuntimeError as exc:
        msg = str(exc)
        benign = (
            "already exist",
            "AlreadyExists",
            "EntityAlreadyExists",
            "ResourceConflict",
            "BucketAlreadyOwnedByYou",
            "BucketAlreadyExists",
            "ConflictException",
            "FileExistsException",
        )
        if any(b.lower() in msg.lower() for b in benign):
            print("  (already exists — continuing)")
            return ""
        raise


def write_json(name, obj):
    path = TMP / name
    path.write_text(json.dumps(obj), encoding="utf-8")
    return path


def zip_lambda(source_dir, zip_path):
    source = ROOT / source_dir
    with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as zf:
        for f in source.iterdir():
            if f.is_file():
                zf.write(f, f.name)
    print(f"Zipped {source} -> {zip_path}")


def zip_source_bundle(zip_path):
    include = ["terraform", "policies", "buildspec"]
    with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as zf:
        for folder in include:
            base = ROOT / folder
            for path in base.rglob("*"):
                if path.is_file():
                    zf.write(path, path.relative_to(ROOT).as_posix())


def put_env(function_name, variables):
    env_path = write_json(f"{function_name}-env.json", {"Variables": variables})
    aws(["lambda", "update-function-configuration",
         "--function-name", function_name,
         "--environment", f"file://{env_path}"])


def wait_lambda_updated(function_name):
    aws(["lambda", "wait", "function-updated-v2", "--function-name", function_name], check=False)
    time.sleep(2)


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--suffix", required=True, help="Unique suffix for bucket names, e.g. x7k2")
    p.add_argument("--account-id", help="12-digit AWS account ID (detected if omitted)")
    args = p.parse_args()

    SUFFIX = args.suffix
    if args.account_id:
        ACCOUNT = args.account_id
    else:
        ident = json.loads(aws(["sts", "get-caller-identity"]))
        ACCOUNT = ident["Account"]

    STATE_BUCKET = f"sicm-terraform-state-{SUFFIX}"
    ARTIFACTS_BUCKET = f"sicm-project-artifacts-{SUFFIX}"
    COGNITO_DOMAIN = f"sicm-{SUFFIX}"
    CALLBACK = "http://localhost:5173/callback"
    LOGOUT = "http://localhost:5173/"

    print("\n" + "=" * 60)
    print("SICM AWS Resource Deployment")
    print(f"Region: {REGION}  Account: {ACCOUNT}  Suffix: {SUFFIX}")
    print("=" * 60)

    # ── 1. S3 ──────────────────────────────────────────────────
    print("\n[1/10] Creating S3 buckets...")
    for bucket in [STATE_BUCKET, ARTIFACTS_BUCKET]:
        aws_ok(["s3api", "create-bucket", "--bucket", bucket,
                "--create-bucket-configuration", f"LocationConstraint={REGION}"])
        aws(["s3api", "put-bucket-versioning", "--bucket", bucket,
             "--versioning-configuration", "Status=Enabled"])
        aws(["s3api", "put-bucket-encryption", "--bucket", bucket,
             "--server-side-encryption-configuration",
             '{"Rules":[{"ApplyServerSideEncryptionByDefault":{"SSEAlgorithm":"AES256"}}]}'])
        aws(["s3api", "put-public-access-block", "--bucket", bucket,
             "--public-access-block-configuration",
             "BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true"])
        print(f"  OK {bucket}")
    for prefix in ["terraform-plans/", "security-reports/", "policy-reports/",
                   "deployment-logs/", "experiment-results/", "source/"]:
        aws(["s3api", "put-object", "--bucket", ARTIFACTS_BUCKET, "--key", prefix])

    source_zip = TMP / "sicm-source.zip"
    zip_source_bundle(source_zip)
    aws(["s3", "cp", str(source_zip), f"s3://{ARTIFACTS_BUCKET}/source/sicm-source.zip"])
    print("  OK source bundle uploaded")

    # ── 2. DynamoDB ────────────────────────────────────────────
    print("\n[2/10] Creating DynamoDB tables...")
    tables = [
        ("SICM-Locks", [{"AttributeName": "lockKey", "KeyType": "HASH"}],
         [{"AttributeName": "lockKey", "AttributeType": "S"}]),
        ("SICM-ChangeRequests", [{"AttributeName": "changeId", "KeyType": "HASH"}],
         [{"AttributeName": "changeId", "AttributeType": "S"}]),
        ("SICM-AuditEvents",
         [{"AttributeName": "changeId", "KeyType": "HASH"},
          {"AttributeName": "eventTime", "KeyType": "RANGE"}],
         [{"AttributeName": "changeId", "AttributeType": "S"},
          {"AttributeName": "eventTime", "AttributeType": "S"}]),
    ]
    for name, schema, attrs in tables:
        aws_ok(["dynamodb", "create-table", "--table-name", name,
                "--attribute-definitions", json.dumps(attrs),
                "--key-schema", json.dumps(schema),
                "--billing-mode", "PAY_PER_REQUEST"])
    for name, _, _ in tables:
        aws(["dynamodb", "wait", "table-exists", "--table-name", name])
        print(f"  OK {name} ACTIVE")

    # ── 3. IAM ─────────────────────────────────────────────────
    print("\n[3/10] Creating IAM roles...")
    lambda_trust = json.dumps({"Version": "2012-10-17", "Statement": [
        {"Effect": "Allow", "Principal": {"Service": "lambda.amazonaws.com"}, "Action": "sts:AssumeRole"}]})
    aws_ok(["iam", "create-role", "--role-name", "SICM-Lambda-Execution-Role",
            "--assume-role-policy-document", lambda_trust])
    aws(["iam", "attach-role-policy", "--role-name", "SICM-Lambda-Execution-Role",
         "--policy-arn", "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole"])
    lambda_ddb_policy = {
        "Version": "2012-10-17",
        "Statement": [
            {"Effect": "Allow",
             "Action": ["dynamodb:GetItem", "dynamodb:PutItem", "dynamodb:UpdateItem",
                        "dynamodb:DeleteItem", "dynamodb:Query", "dynamodb:Scan"],
             "Resource": [
                 f"arn:aws:dynamodb:{REGION}:{ACCOUNT}:table/SICM-Locks",
                 f"arn:aws:dynamodb:{REGION}:{ACCOUNT}:table/SICM-ChangeRequests",
                 f"arn:aws:dynamodb:{REGION}:{ACCOUNT}:table/SICM-AuditEvents"]},
            {"Effect": "Allow",
             "Action": ["states:SendTaskSuccess", "states:SendTaskFailure",
                        "states:StartExecution", "states:DescribeExecution"],
             "Resource": "*"},
            {"Effect": "Allow", "Action": ["cloudwatch:PutMetricData"], "Resource": "*"},
        ],
    }
    aws(["iam", "put-role-policy", "--role-name", "SICM-Lambda-Execution-Role",
         "--policy-name", "SICM-Lambda-DynamoDB-Access",
         "--policy-document", json.dumps(lambda_ddb_policy)])
    print("  OK SICM-Lambda-Execution-Role")

    sfn_trust = json.dumps({"Version": "2012-10-17", "Statement": [
        {"Effect": "Allow", "Principal": {"Service": "states.amazonaws.com"}, "Action": "sts:AssumeRole"}]})
    aws_ok(["iam", "create-role", "--role-name", "SICM-StepFunctions-Role",
            "--assume-role-policy-document", sfn_trust])
    sfn_policy = {
        "Version": "2012-10-17",
        "Statement": [
            {"Effect": "Allow", "Action": ["lambda:InvokeFunction"],
             "Resource": [
                 f"arn:aws:lambda:{REGION}:{ACCOUNT}:function:SICM-ValidateRequest",
                 f"arn:aws:lambda:{REGION}:{ACCOUNT}:function:SICM-LockManager",
                 f"arn:aws:lambda:{REGION}:{ACCOUNT}:function:SICM-ReleaseLock",
                 f"arn:aws:lambda:{REGION}:{ACCOUNT}:function:SICM-ApprovalCallback"]},
            {"Effect": "Allow",
             "Action": ["codebuild:StartBuild", "codebuild:BatchGetBuilds", "codebuild:StopBuild"],
             "Resource": [
                 f"arn:aws:codebuild:{REGION}:{ACCOUNT}:project/SICM-Security-Validation",
                 f"arn:aws:codebuild:{REGION}:{ACCOUNT}:project/SICM-Terraform-Plan",
                 f"arn:aws:codebuild:{REGION}:{ACCOUNT}:project/SICM-Terraform-Apply"]},
            {"Effect": "Allow",
             "Action": ["logs:CreateLogDelivery", "logs:GetLogDelivery", "logs:UpdateLogDelivery",
                        "logs:DeleteLogDelivery", "logs:ListLogDeliveries",
                        "logs:PutResourcePolicy", "logs:DescribeResourcePolicies",
                        "logs:DescribeLogGroups", "logs:CreateLogGroup", "logs:PutLogEvents"],
             "Resource": "*"},
            {"Effect": "Allow",
             "Action": ["events:PutTargets", "events:PutRule", "events:DescribeRule"],
             "Resource": f"arn:aws:events:{REGION}:{ACCOUNT}:rule/StepFunctions*"},
        ],
    }
    aws(["iam", "put-role-policy", "--role-name", "SICM-StepFunctions-Role",
         "--policy-name", "SICM-StepFunctions-Invoke-Resources",
         "--policy-document", json.dumps(sfn_policy)])
    print("  OK SICM-StepFunctions-Role")

    cb_trust = json.dumps({"Version": "2012-10-17", "Statement": [
        {"Effect": "Allow", "Principal": {"Service": "codebuild.amazonaws.com"}, "Action": "sts:AssumeRole"}]})
    aws_ok(["iam", "create-role", "--role-name", "SICM-CodeBuild-Execution-Role",
            "--assume-role-policy-document", cb_trust])
    cb_policy = {
        "Version": "2012-10-17",
        "Statement": [
            {"Effect": "Allow",
             "Action": ["logs:CreateLogGroup", "logs:CreateLogStream", "logs:PutLogEvents"],
             "Resource": "*"},
            {"Effect": "Allow",
             "Action": ["s3:GetObject", "s3:PutObject", "s3:DeleteObject", "s3:ListBucket", "s3:GetBucketLocation"],
             "Resource": [
                 f"arn:aws:s3:::{STATE_BUCKET}", f"arn:aws:s3:::{STATE_BUCKET}/*",
                 f"arn:aws:s3:::{ARTIFACTS_BUCKET}", f"arn:aws:s3:::{ARTIFACTS_BUCKET}/*"]},
            {"Effect": "Allow",
             "Action": ["s3:CreateBucket", "s3:DeleteBucket", "s3:PutBucketVersioning",
                        "s3:PutBucketEncryption", "s3:PutPublicAccessBlock", "s3:GetBucketVersioning",
                        "s3:GetEncryptionConfiguration", "s3:GetBucketPublicAccessBlock",
                        "s3:PutBucketTagging", "s3:GetBucketTagging"],
             "Resource": f"arn:aws:s3:::sicm-demo-target-{SUFFIX}"},
            {"Effect": "Allow",
             "Action": ["dynamodb:DescribeTable", "dynamodb:GetItem", "dynamodb:PutItem",
                        "dynamodb:DeleteItem", "dynamodb:UpdateItem"],
             "Resource": [
                 f"arn:aws:dynamodb:{REGION}:{ACCOUNT}:table/SICM-*"]},
            {"Effect": "Allow",
             "Action": ["codebuild:CreateReportGroup", "codebuild:CreateReport", "codebuild:BatchPutTestCases"],
             "Resource": "*"},
        ],
    }
    aws(["iam", "put-role-policy", "--role-name", "SICM-CodeBuild-Execution-Role",
         "--policy-name", "SICM-CodeBuild-Scoped-Access",
         "--policy-document", json.dumps(cb_policy)])
    print("  OK SICM-CodeBuild-Execution-Role")
    print("  Waiting 12s for IAM roles to propagate...")
    time.sleep(12)

    # ── 4. Lambda ──────────────────────────────────────────────
    print("\n[4/10] Creating Lambda functions...")
    LAMBDA_ROLE_ARN = f"arn:aws:iam::{ACCOUNT}:role/SICM-Lambda-Execution-Role"
    lambda_configs = [
        ("SICM-LockManager", "lambda/lock_manager",
         {"LOCK_TABLE": "SICM-Locks", "AUDIT_TABLE": "SICM-AuditEvents", "REQUEST_TABLE": "SICM-ChangeRequests"}),
        ("SICM-ReleaseLock", "lambda/release_lock",
         {"LOCK_TABLE": "SICM-Locks", "AUDIT_TABLE": "SICM-AuditEvents", "REQUEST_TABLE": "SICM-ChangeRequests"}),
        ("SICM-ValidateRequest", "lambda/validate_request",
         {"REQUEST_TABLE": "SICM-ChangeRequests", "AUDIT_TABLE": "SICM-AuditEvents"}),
        ("SICM-StartWorkflow", "lambda/start_workflow",
         {"REQUEST_TABLE": "SICM-ChangeRequests", "AUDIT_TABLE": "SICM-AuditEvents"}),
        ("SICM-GetChange", "lambda/get_change",
         {"REQUEST_TABLE": "SICM-ChangeRequests", "AUDIT_TABLE": "SICM-AuditEvents", "LOCK_TABLE": "SICM-Locks"}),
        ("SICM-ApprovalCallback", "lambda/approval_callback",
         {"REQUEST_TABLE": "SICM-ChangeRequests", "AUDIT_TABLE": "SICM-AuditEvents"}),
    ]
    for fn_name, source, env_vars in lambda_configs:
        zip_path = TMP / f"{fn_name}.zip"
        zip_lambda(source, zip_path)
        env_path = write_json(f"{fn_name}-env.json", {"Variables": env_vars})
        cfg = {
            "FunctionName": fn_name,
            "Runtime": "python3.12",
            "Role": LAMBDA_ROLE_ARN,
            "Handler": "lambda_function.lambda_handler",
            "Timeout": 30,
            "MemorySize": 256,
            "Environment": {"Variables": env_vars},
        }
        cfg_path = write_json(f"{fn_name}-create.json", cfg)
        try:
            aws(["lambda", "create-function", "--cli-input-json", f"file://{cfg_path}",
                 "--zip-file", f"fileb://{zip_path}"])
        except RuntimeError:
            aws(["lambda", "update-function-code", "--function-name", fn_name,
                 "--zip-file", f"fileb://{zip_path}"])
            wait_lambda_updated(fn_name)
            aws(["lambda", "update-function-configuration", "--function-name", fn_name,
                 "--environment", f"file://{env_path}"])
            wait_lambda_updated(fn_name)
        print(f"  OK {fn_name}")

    # ── 5. Step Functions ──────────────────────────────────────
    print("\n[5/10] Creating Step Functions state machine...")
    aws_ok(["logs", "create-log-group", "--log-group-name", "/aws/vendedlogs/states/SICM-ChangeWorkflow"])
    SFN_ROLE_ARN = f"arn:aws:iam::{ACCOUNT}:role/SICM-StepFunctions-Role"
    sfn_definition = {
        "Comment": "SICM controlled infrastructure change lifecycle",
        "StartAt": "VALIDATING",
        "States": {
            "VALIDATING": {
                "Type": "Task",
                "Resource": "arn:aws:states:::lambda:invoke",
                "Parameters": {
                    "FunctionName": f"arn:aws:lambda:{REGION}:{ACCOUNT}:function:SICM-ValidateRequest",
                    "Payload.$": "$",
                },
                "ResultPath": "$.validation",
                "Next": "SECURITY_CHECK",
                "Catch": [{"ErrorEquals": ["States.ALL"], "Next": "FAILED"}],
            },
            "SECURITY_CHECK": {
                "Type": "Task",
                "Resource": "arn:aws:states:::codebuild:startBuild.sync",
                "Parameters": {
                    "ProjectName": "SICM-Security-Validation",
                    "EnvironmentVariablesOverride": [
                        {"Name": "CHANGE_ID", "Value.$": "$.changeId", "Type": "PLAINTEXT"},
                        {"Name": "ARTIFACTS_BUCKET", "Value": ARTIFACTS_BUCKET, "Type": "PLAINTEXT"},
                    ],
                },
                "ResultPath": "$.security",
                "Next": "ACQUIRE_LOCK",
                "Catch": [{"ErrorEquals": ["States.ALL"], "Next": "FAILED", "ResultPath": "$.error"}],
            },
            "ACQUIRE_LOCK": {
                "Type": "Task",
                "Resource": "arn:aws:states:::lambda:invoke",
                "Parameters": {
                    "FunctionName": f"arn:aws:lambda:{REGION}:{ACCOUNT}:function:SICM-LockManager",
                    "Payload": {
                        "lockKey.$": "$.targetKey",
                        "changeId.$": "$.changeId",
                        "owner.$": "$.requesterSub",
                    },
                },
                "ResultSelector": {"acquired.$": "$.Payload.acquired"},
                "ResultPath": "$.lock",
                "Next": "LOCK_AVAILABLE",
                "Catch": [{"ErrorEquals": ["States.ALL"], "Next": "FAILED", "ResultPath": "$.error"}],
            },
            "LOCK_AVAILABLE": {
                "Type": "Choice",
                "Choices": [{"Variable": "$.lock.acquired", "BooleanEquals": True, "Next": "TERRAFORM_PLAN"}],
                "Default": "CHECK_RETRY_LIMIT",
            },
            "CHECK_RETRY_LIMIT": {
                "Type": "Choice",
                "Choices": [{"Variable": "$.lockRetryCount", "NumericGreaterThan": 30, "Next": "LOCK_TIMEOUT"}],
                "Default": "INCREMENT_RETRY",
            },
            "INCREMENT_RETRY": {
                "Type": "Pass",
                "Parameters": {
                    "changeId.$": "$.changeId",
                    "targetKey.$": "$.targetKey",
                    "environment.$": "$.environment",
                    "resourceType.$": "$.resourceType",
                    "action.$": "$.action",
                    "requesterSub.$": "$.requesterSub",
                    "requesterEmail.$": "$.requesterEmail",
                    "lockRetryCount.$": "States.MathAdd($.lockRetryCount, 1)",
                },
                "Next": "WAITING_FOR_LOCK",
            },
            "WAITING_FOR_LOCK": {"Type": "Wait", "Seconds": 10, "Next": "ACQUIRE_LOCK"},
            "LOCK_TIMEOUT": {
                "Type": "Fail",
                "Error": "LockTimeout",
                "Cause": "Could not acquire lock after maximum retries",
            },
            "TERRAFORM_PLAN": {
                "Type": "Task",
                "Resource": "arn:aws:states:::codebuild:startBuild.sync",
                "Parameters": {
                    "ProjectName": "SICM-Terraform-Plan",
                    "EnvironmentVariablesOverride": [
                        {"Name": "CHANGE_ID", "Value.$": "$.changeId", "Type": "PLAINTEXT"},
                        {"Name": "ARTIFACTS_BUCKET", "Value": ARTIFACTS_BUCKET, "Type": "PLAINTEXT"},
                        {"Name": "UNIQUE_SUFFIX", "Value": SUFFIX, "Type": "PLAINTEXT"},
                        {"Name": "TF_ENVIRONMENT", "Value.$": "$.environment", "Type": "PLAINTEXT"},
                    ],
                },
                "ResultPath": "$.plan",
                "Next": "STORE_TASK_TOKEN",
                "Catch": [{"ErrorEquals": ["States.ALL"], "Next": "RELEASE", "ResultPath": "$.error"}],
            },
            "STORE_TASK_TOKEN": {
                "Type": "Task",
                "Resource": "arn:aws:states:::lambda:invoke.waitForTaskToken",
                "Parameters": {
                    "FunctionName": f"arn:aws:lambda:{REGION}:{ACCOUNT}:function:SICM-ApprovalCallback",
                    "Payload": {"taskToken.$": "$$.Task.Token", "changeId.$": "$.changeId"},
                },
                "ResultPath": "$.approval",
                "TimeoutSeconds": 86400,
                "Next": "TERRAFORM_APPLY",
                "Catch": [{"ErrorEquals": ["States.ALL"], "Next": "RELEASE", "ResultPath": "$.error"}],
            },
            "TERRAFORM_APPLY": {
                "Type": "Task",
                "Resource": "arn:aws:states:::codebuild:startBuild.sync",
                "Parameters": {
                    "ProjectName": "SICM-Terraform-Apply",
                    "EnvironmentVariablesOverride": [
                        {"Name": "CHANGE_ID", "Value.$": "$.changeId", "Type": "PLAINTEXT"},
                        {"Name": "ARTIFACTS_BUCKET", "Value": ARTIFACTS_BUCKET, "Type": "PLAINTEXT"},
                        {"Name": "UNIQUE_SUFFIX", "Value": SUFFIX, "Type": "PLAINTEXT"},
                        {"Name": "TF_ENVIRONMENT", "Value.$": "$.environment", "Type": "PLAINTEXT"},
                    ],
                },
                "ResultPath": "$.apply",
                "Next": "RELEASE",
                "Catch": [{"ErrorEquals": ["States.ALL"], "Next": "RECOVERY_REQUIRED", "ResultPath": "$.error"}],
            },
            "RELEASE": {
                "Type": "Task",
                "Resource": "arn:aws:states:::lambda:invoke",
                "Parameters": {
                    "FunctionName": f"arn:aws:lambda:{REGION}:{ACCOUNT}:function:SICM-ReleaseLock",
                    "Payload": {"lockKey.$": "$.targetKey", "changeId.$": "$.changeId"},
                },
                "ResultPath": "$.release",
                "Next": "COMPLETED",
                "Catch": [{"ErrorEquals": ["States.ALL"], "Next": "RECOVERY_REQUIRED"}],
            },
            "COMPLETED": {"Type": "Succeed"},
            "RECOVERY_REQUIRED": {
                "Type": "Fail",
                "Error": "RecoveryRequired",
                "Cause": "Inspect actual Terraform state and lock ownership before releasing.",
            },
            "FAILED": {
                "Type": "Fail",
                "Error": "ChangeWorkflowFailed",
                "Cause": "Workflow step failed — check execution history.",
            },
        },
    }
    def_path = write_json("sfn-definition.json", sfn_definition)
    log_cfg = {
        "level": "ERROR",
        "includeExecutionData": False,
        "destinations": [{
            "cloudWatchLogsLogGroup": {
                "logGroupArn": f"arn:aws:logs:{REGION}:{ACCOUNT}:log-group:/aws/vendedlogs/states/SICM-ChangeWorkflow:*"
            }
        }],
    }
    SM_ARN = ""
    try:
        result = aws(["stepfunctions", "create-state-machine",
                      "--name", "SICM-ChangeWorkflow",
                      "--definition", f"file://{def_path}",
                      "--role-arn", SFN_ROLE_ARN,
                      "--type", "STANDARD",
                      "--logging-configuration", json.dumps(log_cfg)])
        SM_ARN = json.loads(result)["stateMachineArn"]
    except RuntimeError:
        listed = json.loads(aws(["stepfunctions", "list-state-machines"]))
        SM_ARN = next((m["stateMachineArn"] for m in listed.get("stateMachines", [])
                       if m["name"] == "SICM-ChangeWorkflow"), "")
        if SM_ARN:
            aws(["stepfunctions", "update-state-machine",
                 "--state-machine-arn", SM_ARN,
                 "--definition", f"file://{def_path}",
                 "--role-arn", SFN_ROLE_ARN], check=False)
    print(f"  OK state machine {SM_ARN}")

    if SM_ARN:
        wait_lambda_updated("SICM-StartWorkflow")
        put_env("SICM-StartWorkflow", {
            "REQUEST_TABLE": "SICM-ChangeRequests",
            "AUDIT_TABLE": "SICM-AuditEvents",
            "STATE_MACHINE_ARN": SM_ARN,
        })
        for fn in ["SICM-ValidateRequest", "SICM-LockManager", "SICM-ReleaseLock", "SICM-ApprovalCallback"]:
            aws_ok(["lambda", "add-permission",
                    "--function-name", fn,
                    "--statement-id", "AllowStepFunctions",
                    "--action", "lambda:InvokeFunction",
                    "--principal", "states.amazonaws.com",
                    "--source-arn", SM_ARN])

    # ── 6. Terraform files ─────────────────────────────────────
    print("\n[6/10] Updating Terraform backend...")
    (ROOT / "terraform" / "backend.tf").write_text(
        f'''terraform {{
  backend "s3" {{
    bucket       = "{STATE_BUCKET}"
    key          = "development/terraform.tfstate"
    region       = "{REGION}"
    encrypt      = true
    use_lockfile = true
  }}
}}
''',
        encoding="utf-8",
    )
    main_tf = (ROOT / "terraform" / "main.tf").read_text(encoding="utf-8")
    if "REPLACE_SUFFIX" in main_tf:
        (ROOT / "terraform" / "main.tf").write_text(main_tf.replace("REPLACE_SUFFIX", SUFFIX), encoding="utf-8")
    print("  OK terraform/backend.tf")

    # ── 7. Cognito ─────────────────────────────────────────────
    print("\n[7/10] Creating Cognito user pool...")
    pool_id = ""
    listed = json.loads(aws(["cognito-idp", "list-user-pools", "--max-results", "60"]))
    for pool in listed.get("UserPools", []):
        if pool.get("Name") == "SICM-UserPool":
            pool_id = pool["Id"]
            break
    if not pool_id:
        created = json.loads(aws([
            "cognito-idp", "create-user-pool",
            "--pool-name", "SICM-UserPool",
            "--auto-verified-attributes", "email",
            "--username-attributes", "email",
            "--policies", json.dumps({
                "PasswordPolicy": {
                    "MinimumLength": 8,
                    "RequireUppercase": True,
                    "RequireLowercase": True,
                    "RequireNumbers": True,
                    "RequireSymbols": False,
                }
            }),
            "--schema", json.dumps([
                {"Name": "email", "Required": True, "Mutable": True, "AttributeDataType": "String"}
            ]),
        ]))
        pool_id = created["UserPool"]["Id"]
    print(f"  OK user pool {pool_id}")

    for group in ["Developers", "Approvers", "Admins"]:
        aws_ok(["cognito-idp", "create-group", "--user-pool-id", pool_id, "--group-name", group])

    client_id = ""
    clients = json.loads(aws(["cognito-idp", "list-user-pool-clients", "--user-pool-id", pool_id, "--max-results", "60"]))
    for c in clients.get("UserPoolClients", []):
        if c.get("ClientName") == "SICM-Web":
            client_id = c["ClientId"]
            break
    if not client_id:
        client = json.loads(aws([
            "cognito-idp", "create-user-pool-client",
            "--user-pool-id", pool_id,
            "--client-name", "SICM-Web",
            "--no-generate-secret",
            "--explicit-auth-flows", "ALLOW_USER_PASSWORD_AUTH", "ALLOW_REFRESH_TOKEN_AUTH", "ALLOW_USER_SRP_AUTH",
            "--supported-identity-providers", "COGNITO",
            "--callback-urls", CALLBACK,
            "--logout-urls", LOGOUT,
            "--allowed-o-auth-flows", "code",
            "--allowed-o-auth-scopes", "openid", "email", "profile",
            "--allowed-o-auth-flows-user-pool-client",
            "--prevent-user-existence-errors", "ENABLED",
        ]))
        client_id = client["UserPoolClient"]["ClientId"]
    else:
        aws(["cognito-idp", "update-user-pool-client",
             "--user-pool-id", pool_id,
             "--client-id", client_id,
             "--explicit-auth-flows", "ALLOW_USER_PASSWORD_AUTH", "ALLOW_REFRESH_TOKEN_AUTH", "ALLOW_USER_SRP_AUTH",
             "--supported-identity-providers", "COGNITO",
             "--callback-urls", CALLBACK,
             "--logout-urls", LOGOUT,
             "--allowed-o-auth-flows", "code",
             "--allowed-o-auth-scopes", "openid", "email", "profile",
             "--allowed-o-auth-flows-user-pool-client",
             "--prevent-user-existence-errors", "ENABLED"], check=False)
    print(f"  OK app client {client_id}")

    aws_ok(["cognito-idp", "create-user-pool-domain",
            "--domain", COGNITO_DOMAIN, "--user-pool-id", pool_id])
    print(f"  OK hosted UI domain {COGNITO_DOMAIN}")

    # ── 8. CodeBuild ───────────────────────────────────────────
    print("\n[8/10] Creating CodeBuild projects...")
    cb_role = f"arn:aws:iam::{ACCOUNT}:role/SICM-CodeBuild-Execution-Role"
    projects = [
        ("SICM-Security-Validation", "buildspec/security-buildspec.yml"),
        ("SICM-Terraform-Plan", "buildspec/plan-buildspec.yml"),
        ("SICM-Terraform-Apply", "buildspec/apply-buildspec.yml"),
    ]
    for name, spec in projects:
        body = {
            "name": name,
            "source": {
                "type": "S3",
                "location": f"{ARTIFACTS_BUCKET}/source/sicm-source.zip",
                "buildspec": spec,
            },
            "artifacts": {"type": "NO_ARTIFACTS"},
            "environment": {
                "type": "LINUX_CONTAINER",
                "image": "aws/codebuild/amazonlinux2-x86_64-standard:5.0",
                "computeType": "BUILD_GENERAL1_SMALL",
                "environmentVariables": [
                    {"name": "ARTIFACTS_BUCKET", "value": ARTIFACTS_BUCKET, "type": "PLAINTEXT"},
                    {"name": "UNIQUE_SUFFIX", "value": SUFFIX, "type": "PLAINTEXT"},
                ],
            },
            "serviceRole": cb_role,
        }
        path = write_json(f"{name}.json", body)
        try:
            aws(["codebuild", "create-project", "--cli-input-json", f"file://{path}"])
        except RuntimeError:
            upd = {
                "name": name,
                "source": body["source"],
                "artifacts": body["artifacts"],
                "environment": body["environment"],
                "serviceRole": cb_role,
            }
            upath = write_json(f"{name}-upd.json", upd)
            aws(["codebuild", "update-project", "--cli-input-json", f"file://{upath}"], check=False)
        print(f"  OK {name}")

    # ── 9. API Gateway ─────────────────────────────────────────
    print("\n[9/10] Creating HTTP API...")
    api_id = ""
    apis = json.loads(aws(["apigatewayv2", "get-apis"]))
    for api in apis.get("Items", []):
        if api.get("Name") == "SICM-ChangeManagement-API":
            api_id = api["ApiId"]
            break
    cors = {
        "AllowOrigins": ["http://localhost:5173"],
        "AllowMethods": ["GET", "POST", "OPTIONS"],
        "AllowHeaders": ["Authorization", "Content-Type"],
        "MaxAge": 86400,
    }
    if not api_id:
        created = json.loads(aws([
            "apigatewayv2", "create-api",
            "--name", "SICM-ChangeManagement-API",
            "--protocol-type", "HTTP",
            "--cors-configuration", json.dumps(cors),
        ]))
        api_id = created["ApiId"]
    else:
        aws(["apigatewayv2", "update-api", "--api-id", api_id,
             "--cors-configuration", json.dumps(cors)], check=False)
    print(f"  OK API {api_id}")

    issuer = f"https://cognito-idp.{REGION}.amazonaws.com/{pool_id}"
    auth_id = ""
    auths = json.loads(aws(["apigatewayv2", "get-authorizers", "--api-id", api_id]))
    for a in auths.get("Items", []):
        if a.get("Name") == "SICM-Cognito":
            auth_id = a["AuthorizerId"]
            break
    if not auth_id:
        auth = json.loads(aws([
            "apigatewayv2", "create-authorizer",
            "--api-id", api_id,
            "--authorizer-type", "JWT",
            "--identity-source", "$request.header.Authorization",
            "--name", "SICM-Cognito",
            "--jwt-configuration", json.dumps({"Audience": [client_id], "Issuer": issuer}),
        ]))
        auth_id = auth["AuthorizerId"]
    print(f"  OK JWT authorizer {auth_id}")

    def integration_for(fn_name):
        uri = f"arn:aws:lambda:{REGION}:{ACCOUNT}:function:{fn_name}"
        integ = json.loads(aws([
            "apigatewayv2", "create-integration",
            "--api-id", api_id,
            "--integration-type", "AWS_PROXY",
            "--integration-uri", uri,
            "--payload-format-version", "2.0",
            "--integration-method", "POST",
        ]))
        aws_ok(["lambda", "add-permission",
                "--function-name", fn_name,
                "--statement-id", f"apigw-{api_id}",
                "--action", "lambda:InvokeFunction",
                "--principal", "apigateway.amazonaws.com",
                "--source-arn", f"arn:aws:execute-api:{REGION}:{ACCOUNT}:{api_id}/*/*"])
        return integ["IntegrationId"]

    start_id = integration_for("SICM-StartWorkflow")
    get_id = integration_for("SICM-GetChange")
    appr_id = integration_for("SICM-ApprovalCallback")

    existing_routes = json.loads(aws(["apigatewayv2", "get-routes", "--api-id", api_id])).get("Items", [])
    existing_keys = {r.get("RouteKey") for r in existing_routes}

    def ensure_route(route_key, integ_id):
        if route_key in existing_keys:
            return
        aws(["apigatewayv2", "create-route",
             "--api-id", api_id,
             "--route-key", route_key,
             "--target", f"integrations/{integ_id}",
             "--authorization-type", "JWT",
             "--authorizer-id", auth_id])

    ensure_route("POST /changes", start_id)
    ensure_route("GET /changes", get_id)
    ensure_route("GET /changes/{changeId}", get_id)
    ensure_route("POST /changes/{changeId}/approve", appr_id)
    ensure_route("POST /changes/{changeId}/reject", appr_id)

    stages = json.loads(aws(["apigatewayv2", "get-stages", "--api-id", api_id])).get("Items", [])
    if not any(s.get("StageName") == "$default" for s in stages):
        aws(["apigatewayv2", "create-stage", "--api-id", api_id,
             "--stage-name", "$default", "--auto-deploy"])
    api_url = f"https://{api_id}.execute-api.{REGION}.amazonaws.com"
    print(f"  OK API URL {api_url}")

    # ── 10. CloudWatch + frontend config ───────────────────────
    print("\n[10/10] CloudWatch dashboard and frontend config...")
    dashboard = {
        "widgets": [
            {"type": "metric", "x": 0, "y": 0, "width": 12, "height": 6,
             "properties": {"title": "Lock concurrency", "region": REGION, "stat": "Sum", "period": 60,
                            "metrics": [["SICM/Concurrency", "LockAcquired"], [".", "LockConflict"]]}},
            {"type": "log", "x": 12, "y": 0, "width": 12, "height": 6,
             "properties": {"title": "Lambda errors", "region": REGION,
                            "query": "SOURCE '/aws/lambda/SICM-StartWorkflow' | SOURCE '/aws/lambda/SICM-ApprovalCallback'\n| fields @timestamp, @message\n| filter @message like /ERROR|Error|Exception/\n| sort @timestamp desc\n| limit 20",
                            "view": "table"}},
        ]
    }
    aws(["cloudwatch", "put-dashboard", "--dashboard-name", "SICM-Operations",
         "--dashboard-body", json.dumps(dashboard)], check=False)

    config_js = f"""// Generated by deploy.py — do not commit secrets
const config = {{
  cognito: {{
    region: '{REGION}',
    userPoolId: '{pool_id}',
    clientId: '{client_id}',
    domain: '{COGNITO_DOMAIN}.auth.{REGION}.amazoncognito.com',
    redirectUri: window.location.origin + '/callback',
    logoutUri: window.location.origin + '/',
  }},
  apiBaseUrl: '{api_url}',
  lockPollIntervalMs: 5000,
  maxLockRetries: 30,
}};

export default config;
"""
    (ROOT / "frontend" / "src" / "config.js").write_text(config_js, encoding="utf-8")
    print("  OK frontend/src/config.js")

    print("\n" + "=" * 60)
    print("SICM AWS resources are ready.")
    print("=" * 60)
    print(f"State bucket:      {STATE_BUCKET}")
    print(f"Artifacts bucket:  {ARTIFACTS_BUCKET}")
    print(f"State machine:     {SM_ARN}")
    print(f"User pool:         {pool_id}")
    print(f"App client:        {client_id}")
    print(f"Hosted UI:         https://{COGNITO_DOMAIN}.auth.{REGION}.amazoncognito.com")
    print(f"API:               {api_url}")
    print("\nCreate three Cognito users (email sign-in) and add them to groups:")
    print("  Developers, Approvers, Admins")
    print("Then run:")
    print("  cd frontend")
    print("  npm install")
    print("  npm run dev")


if __name__ == "__main__":
    try:
        os.chdir(ROOT)
        main()
    except RuntimeError:
        sys.exit(1)
