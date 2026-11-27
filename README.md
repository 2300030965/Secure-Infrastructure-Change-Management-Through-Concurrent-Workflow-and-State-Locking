# 🔒 SICM — Secure Infrastructure Change Management

> **IEEE Research Project** | Concurrent Workflow & State Locking on AWS

A production-grade, policy-enforced infrastructure change management system built on AWS. Only **one developer** can hold the infrastructure lock at a time. All changes go through authenticated request → security scan → state lock → Terraform plan → human approval → apply → lock release.

---

## ✅ Quick Deployment (AWS CLI)

> **Prerequisites**: AWS CLI v2, Python 3. Use **IAM access keys** (`aws configure`). A console email/password cannot be used by the CLI.

```bash
# 1. IAM user with AdministratorAccess (or equivalent) — Access key + secret
aws configure
# Region: ap-south-1
# Output: json

# 2. Confirm the session is valid
aws sts get-caller-identity

# 3. Deploy all AWS resources (S3, DynamoDB, IAM, Lambda, Step Functions,
#    Cognito, API Gateway, CodeBuild, CloudWatch). Writes frontend/src/config.js
python deploy.py --suffix x7k2

# 4. In Cognito, create users (email sign-in) and add them to
#    Developers / Approvers / Admins

# 5. Start the dashboard
cd frontend
npm install
npm run dev
```

---

## 🏗️ Architecture

```
Browser (React Dashboard)
        ↓  Cognito JWT
API Gateway (HTTP API + JWT Authorizer)
        ↓
Lambda Functions
  ├── SICM-ValidateRequest   → validates + starts Step Functions
  ├── SICM-LockManager       → DynamoDB conditional PutItem (acquire)
  ├── SICM-ReleaseLock       → DynamoDB conditional DeleteItem (release)
  ├── SICM-GetChange         → read change details + audit log
  └── SICM-ApprovalCallback  → stores task token + handles approval
        ↓
Step Functions (SICM-ChangeWorkflow)
  VALIDATING → SECURITY_CHECK → ACQUIRE_LOCK → TERRAFORM_PLAN
  → APPROVAL (waitForTaskToken) → TERRAFORM_APPLY → RELEASE → COMPLETED
        ↓
CodeBuild Projects
  ├── SICM-Security-Validation  (Checkov + OPA/Rego)
  ├── SICM-Terraform-Plan       (terraform plan → S3 artifact)
  └── SICM-Terraform-Apply      (download approved plan → apply)
        ↓
AWS Target Resources (S3, EC2, VPC, IAM)
        ↓
DynamoDB Tables (Locks, ChangeRequests, AuditEvents)
CloudWatch (Logs + Custom Metrics + Dashboard)
```

---

## 📁 Project Structure

```
Secure-Infrastructure-Change-Management/
├── deploy.py                   ← Automated AWS resource creation
├── terraform/
│   ├── backend.tf              ← S3 remote state + native lockfile
│   ├── versions.tf
│   ├── providers.tf
│   ├── variables.tf
│   ├── main.tf                 ← Demo S3 bucket (safe first target)
│   └── outputs.tf
├── policies/
│   ├── security.rego           ← OPA/Rego policy (region, encryption, tags)
│   ├── test-input.json         ← Compliant test input
│   └── test-input-deny.json    ← Deliberately non-compliant input
├── buildspec/
│   ├── security-buildspec.yml  ← Checkov + OPA scan
│   ├── plan-buildspec.yml      ← terraform plan + upload artifact
│   └── apply-buildspec.yml     ← download approved plan + apply
├── lambda/
│   ├── start_workflow/lambda_function.py
│   ├── validate_request/lambda_function.py
│   ├── lock_manager/lambda_function.py
│   ├── release_lock/lambda_function.py
│   ├── get_change/lambda_function.py
│   └── approval_callback/lambda_function.py
└── frontend/                   ← React + Vite dashboard
    ├── src/
    │   ├── App.jsx
    │   ├── config.js           ← ⚠️ Update with YOUR AWS IDs
    │   ├── context/AuthContext.jsx
    │   ├── services/api.js
    │   ├── components/Layout.jsx
    │   └── pages/
    │       ├── Login.jsx
    │       ├── Dashboard.jsx
    │       ├── SubmitChange.jsx
    │       ├── ChangeDetail.jsx
    │       ├── ApprovalQueue.jsx
    │       ├── ActiveUsers.jsx
    │       └── AuditLog.jsx
    └── package.json
```

---

## 🔧 After deploy.py

`deploy.py` now creates Cognito, HTTP API (JWT authorizer + routes), CodeBuild (S3 source, no GitHub required), and writes `frontend/src/config.js`.

Still do this in the console once:

1. Cognito → **SICM-UserPool** → create three users (email as username)
2. Assign groups: **Developers**, **Approvers**, **Admins** (self-approval is blocked, so the developer and approver must be different users)
3. Sign in at `http://localhost:5173` via Hosted UI (`http://localhost:5173/callback`)

---

## 🧪 Test Scenarios

| Test | How | Expected |
|------|-----|----------|
| T1 — Unauthorized | POST /changes without token | 401 Unauthorized |
| T2 — Checkov block | Submit insecure Terraform | Build fails, no lock acquired |
| T3 — OPA denial | `publicAccess: true` in input | Policy denied, no deployment |
| T4 — Concurrency | Two developers, same targetKey | One waits (WAITING_FOR_LOCK) |
| T5 — Full workflow | Compliant change → approve | Plan applied, lock released |
| T6 — No-lock baseline | Parallel applies without SICM | Record conflicts and compare |

---

## 🔒 State Locking Explained

```
Developer A submits CHG-001 (targetKey: "development-shared")
  → DynamoDB PutItem with ConditionExpression: attribute_not_exists(lockKey)
  → ✅ LOCK_ACQUIRED

Developer B submits CHG-002 (same targetKey)
  → DynamoDB PutItem — ConditionalCheckFailedException
  → 🔄 WAITING_FOR_LOCK (Step Functions Wait 10s → retry)

Developer A workflow completes
  → DynamoDB DeleteItem with ConditionExpression: changeId = "CHG-001"
  → ✅ RELEASED

Developer B retries
  → ✅ LOCK_ACQUIRED
```

---

## 📊 CloudWatch Metrics

| Namespace | Metric | Description |
|-----------|--------|-------------|
| SICM/Concurrency | LockAcquired | Successful lock acquisitions |
| SICM/Concurrency | LockConflict | Contention events |
| SICM/Concurrency | LockWaitTime | Time spent waiting |
| SICM/Security | CheckovDuration | Scan duration |
| SICM/Security | OPADuration | Policy evaluation time |
| SICM/Deployment | ApplyDuration | Terraform apply time |
| SICM/Workflow | TotalLifecycleDuration | End-to-end time |

---

## 🛡️ Security Controls

- ✅ Cognito JWT authentication on every API route
- ✅ Group-based authorization (Developers / Approvers / Admins)
- ✅ Self-approval prohibited in backend code
- ✅ Task tokens stored server-side (never sent to browser)
- ✅ Checkov IaC static analysis
- ✅ OPA/Rego policy gate (region, encryption, public access, tags)
- ✅ DynamoDB conditional writes (application-level lock)
- ✅ Terraform S3 backend native lockfile (state-level protection)
- ✅ Approved saved plan checksum verified before apply
- ✅ All lifecycle events in DynamoDB audit trail
- ✅ CloudWatch logs for all Lambda, CodeBuild and Step Functions

---

## 💡 Research Objectives Evidence

| Objective | Implementation |
|-----------|---------------|
| O1 — Identity & Access | Cognito User Pool, JWT authorizer, group checks in Lambda |
| O2 — IaC Security | Checkov + OPA/Rego in CodeBuild gate |
| O3 — Distributed Lock | DynamoDB PutItem with `attribute_not_exists`, ownership-verified release |
| O4 — Workflow Orchestration | Step Functions Standard with 10 states + bounded retry |
| O5 — Deployment & Monitoring | Terraform apply, CloudWatch logs/metrics/dashboard |
