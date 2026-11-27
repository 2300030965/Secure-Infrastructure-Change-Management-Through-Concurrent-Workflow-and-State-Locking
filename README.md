<<<<<<< HEAD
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
=======
<div align="center">

# 🛡️ SICM

## **Secure Infrastructure Change Management**
### Concurrent Workflow & State Locking for Terraform on AWS

<p>
<a href="#-project-at-a-glance"><img src="https://img.shields.io/badge/PROJECT-SICM-0B1020?style=for-the-badge&labelColor=111827" /></a>
<a href="#-architecture"><img src="https://img.shields.io/badge/AWS-CLOUD-FF9900?style=for-the-badge&logo=amazonaws&logoColor=white" /></a>
<a href="#-security-pipeline"><img src="https://img.shields.io/badge/SECURITY-DEFENCE--IN--DEPTH-00B8A9?style=for-the-badge" /></a>
<a href="#-concurrency-control"><img src="https://img.shields.io/badge/CONCURRENCY-LOCKED-7C3AED?style=for-the-badge" /></a>
</p>

<p>
<img src="https://img.shields.io/badge/Terraform-844FBA?style=flat-square&logo=terraform&logoColor=white" />
<img src="https://img.shields.io/badge/React-61DAFB?style=flat-square&logo=react&logoColor=111827" />
<img src="https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white" />
<img src="https://img.shields.io/badge/AWS%20Lambda-FF9900?style=flat-square&logo=awslambda&logoColor=white" />
<img src="https://img.shields.io/badge/Step%20Functions-FF9900?style=flat-square&logo=amazonaws&logoColor=white" />
<img src="https://img.shields.io/badge/DynamoDB-4053D6?style=flat-square&logo=amazondynamodb&logoColor=white" />
<img src="https://img.shields.io/badge/Checkov-00A98F?style=flat-square" />
<img src="https://img.shields.io/badge/OPA%20%2F%20Rego-7C3AED?style=flat-square" />
<img src="https://img.shields.io/badge/CloudWatch-FF4F8B?style=flat-square&logo=amazoncloudwatch&logoColor=white" />
</p>

> **A governed infrastructure-change lifecycle that connects identity, validation, IaC security, policy enforcement, state locking, approval, Terraform execution and audit into one controlled workflow.**

<br/>

<table>
<tr>
<td align="center"><b>🔐 IDENTITY</b><br/>Cognito + IAM/RBAC</td>
<td align="center"><b>🛡️ SECURITY</b><br/>Checkov + OPA/Rego</td>
<td align="center"><b>🔒 CONCURRENCY</b><br/>DynamoDB Lock</td>
<td align="center"><b>⚙️ EXECUTION</b><br/>Terraform + AWS</td>
<td align="center"><b>📜 AUDIT</b><br/>CloudWatch</td>
</tr>
</table>

</div>

---

## 🎯 Project at a Glance

<table>
<tr>
<td width="50%" valign="top">

### The Problem

Cloud infrastructure is increasingly changed through **Infrastructure as Code (IaC)**. When multiple requests target the same infrastructure state concurrently, uncoordinated execution can create:

- ⚠️ stale plans
- ⚠️ state conflicts
- ⚠️ race conditions
- ⚠️ insecure IaC changes
- ⚠️ policy violations
- ⚠️ weak approval control
- ⚠️ incomplete audit trails

</td>

<td width="50%" valign="top">

### The SICM Approach

SICM places a controlled workflow around Terraform:

**Authenticate → Authorize → Validate → Secure → Govern → Lock → Plan → Approve → Apply → Release → Audit**

The key design principle is simple:

> **Invalid and unsafe changes should be rejected before they consume the shared infrastructure lock.**

</td>
</tr>
</table>

---

# 🧭 Quick Navigation

| 🏠 Overview | 🏗️ Architecture | 🔄 Workflow |
|:---:|:---:|:---:|
| [Project](#-project-at-a-glance) | [Architecture](#️-architecture) | [Lifecycle](#-secure-change-lifecycle) |
| [Security](#-security-pipeline) | [Concurrency](#-concurrency-control) | [AWS](#️-aws-services) |
| [Screenshots](#️-project-screenshots) | [Evaluation](#-evaluation-plan) | [Future Work](#-future-work) |

---

# 🏷️ Project Identity

<table>
<tr>
<th align="left">Field</th>
<th align="left">Details</th>
</tr>

<tr>
<td><b>Project</b></td>
<td>Secure Infrastructure Change Management Through Concurrent Workflow and State Locking</td>
</tr>

<tr>
<td><b>Institution</b></td>
<td>Koneru Lakshmaiah Education Foundation (Deemed to be University)</td>
</tr>

<tr>
<td><b>Department</b></td>
<td>Department of Computer Science and Engineering</td>
</tr>

<tr>
<td><b>Course</b></td>
<td>23IE4053A</td>
</tr>

<tr>
<td><b>Use-Case ID</b></td>
<td>CLOUD-238</td>
</tr>

<tr>
<td><b>Team</b></td>
<td>C2C-91</td>
</tr>

<tr>
<td><b>Cluster</b></td>
<td>Cluster A – Software Systems Engineering</td>
</tr>

<tr>
<td><b>Academic Year</b></td>
<td>2026–2027</td>
</tr>

<tr>
<td><b>Faculty Guide</b></td>
<td>Dr. Adapa Gopi</td>
</tr>

<tr>
<td><b>Submission</b></td>
<td>November 2026</td>
</tr>

</table>

### 👥 Team

| Member | University ID |
|---|---:|
| **Pasupuleti Vamshi Karthik** | **2300030965** |
| **Dasetty Kavya Sri** | **2300030159** |
| **Penti Sonika** | **2300030527** |

---

# 🖼️ Project Screenshots

> The following visuals are extracted from the project report and included in this repository so that the project is visually understandable directly from GitHub.

### 01 · System Architecture

<p align="center">
<img src="docs/images/architecture.png" alt="Secure Infrastructure Change Management Architecture" width="92%" />
</p>

<div align="center">
<sub><b>Figure 1 — Proposed Secure Infrastructure Change-Management Architecture</b></sub>
</div>

<br/>

### 02 · SICM Dashboard

<p align="center">
<img src="docs/images/dashboard.png" alt="SICM Dashboard" width="92%" />
</p>

<div align="center">
<sub><b>Figure 6 — Implementation Screenshot of the Secure Infrastructure Change Management (SICM) Dashboard</b></sub>
</div>

<br/>

### 03 · Implementation Audit Log

<p align="center">
<img src="docs/images/audit-log.png" alt="SICM Audit Log" width="92%" />
</p>

<div align="center">
<sub><b>Figure 5 — Implementation Audit Log</b></sub>
</div>

---

# 🏗️ Architecture

### The system is intentionally layered

```mermaid
flowchart TB

    U[👤 User / Developer] --> C[🔐 Amazon Cognito]
    C --> I[🛡️ IAM + Application RBAC]
    I --> A[🌐 API Gateway]
    A --> L[⚡ Lambda Change Manager]
    L --> S[🔄 Step Functions]

    S --> V[✅ Validation]
    V --> CK[🔍 Checkov]
    CK --> OP[📜 OPA / Rego]
    OP --> D{🔒 DynamoDB Lock}

    D -->|Lock acquired| P[📋 Terraform Plan]
    D -->|Lock unavailable| W[⏳ WAITING_FOR_LOCK]
    W --> D

    P --> AP[👤 Approval Gate]
    AP -->|Approved| TA[🚀 Terraform Apply]
    AP -->|Denied| R[↩️ Release / Reject]

    TA --> AWS[☁️ AWS Resources]
    AWS --> CW[📊 CloudWatch Audit]

    TA --> RL[🔓 Lock Release]
    RL --> CW
>>>>>>> b7950177ca4c05e860c0337ce1e5b502c1a356e0
