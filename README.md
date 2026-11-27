# Secure Infrastructure Change Management Through Concurrent Workflow and State Locking
 
> A secure, AWS-based framework that controls concurrent Terraform changes through one governed lifecycle: identity, validation, security scanning, policy checks, state locking, approval, execution and audit.
 
**Koneru Lakshmaiah Education Foundation (Deemed to be University)**
Department of Computer Science and Engineering | B.Tech Capstone Project | Academic Year 2026–2027
 
---
 
## Project Identity
 
| Item | Details |
|---|---|
| Project title | Secure Infrastructure Change Management Through Concurrent Workflow and State Locking |
| Course | Cloud Infrastructure Engineering |
| Course code | 23IE4053A |
| Portal use-case ID | CLOUD-238 |
| Team / Batch No. | C2C-91 |
| Section | CSE-2 |
| Approved cluster | Cluster A – Software Systems Engineering |
| Submission | November 2026 |
 
---
 
## Team
 
| Name | University ID | Role |
|---|---|---|
| Pasupuleti Vamshi Karthik | 2300030965 | Co-author of presentation, poster and IEEE paper; joint design and evaluation planning |
| Dasetty Kavya Sri | 2300030159 | Co-author of presentation, poster and IEEE paper; joint design and evaluation planning |
| Penti Sonika | 2300030527 | Co-author of presentation, poster and IEEE paper; joint design and evaluation planning |
 
### Faculty Guide
 
**Dr. Adapa Gopi**
Associate Professor, Department of CSE (CSE-2)
Koneru Lakshmaiah Education Foundation (Deemed to be University)
 
---
 
## Problem Statement
 
Infrastructure as Code (IaC) makes cloud changes repeatable, but it also increases the number of actors (developers, teams, CI/CD pipelines) who can modify the same environment at the same time. This can lead to:
 
- Terraform state conflicts and race conditions
- Plans generated against outdated state
- Insecure or non-compliant configurations reaching deployment
- Unauthorised or unapproved changes
- Weak audit evidence
Terraform's backend lock protects the state file during a write, but it does not decide **who** may request a change, **which checks** must pass first, or **whether an approval** was obtained. Existing tools handle provisioning, scanning, policy checking and orchestration separately.
 
## Project Goal
 
To design and evaluate a secure AWS-based change-management system that controls concurrent Terraform operations using identity verification, policy validation, workflow orchestration, state locking, approval and auditing, and to compare it against an uncoordinated parallel-deployment baseline.
 
---
 
## Core Idea
 
Every infrastructure change follows one fixed path:
 
```
Cognito authentication → IAM/RBAC authorisation → API Gateway + Lambda validation
→ Checkov scan → OPA/Rego policy → DynamoDB conditional-write lock
→ Terraform plan → Approval → Terraform apply → Lock release → CloudWatch audit
```
 
Two ordering rules are central to the design:
 
1. **Security and policy checks run before the lock is requested**, so an invalid or insecure request never occupies the shared lock.
2. **The lock is acquired before the Terraform plan is generated**, so the plan is built against state that competing workflows cannot change.
---
 
## Architecture
 
| Component | Responsibility |
|---|---|
| React Dashboard | Submit change requests and display workflow status |
| Amazon Cognito | Authenticate users and provide identity context |
| IAM / RBAC | Authorise actions by role and permission |
| API Gateway + Lambda | Receive, validate and create change requests |
| AWS Step Functions | Orchestrate the end-to-end lifecycle and failure paths |
| Checkov | Detect known IaC security misconfigurations |
| Open Policy Agent (Rego) | Evaluate organisation-specific policy rules |
| Amazon DynamoDB | Store lock ownership and coordinate concurrent requests |
| Terraform | Plan and apply approved changes (EC2, VPC, S3, IAM) |
| Amazon CloudWatch | Logs, metrics, timestamps and audit events keyed by change ID |
| GitHub Actions | Source control and automation |
 
### Workflow States
 
`SUBMITTED` → `VALIDATING` → `SECURITY_CHECK` → `WAITING_FOR_LOCK` → `LOCK_ACQUIRED` → `TERRAFORM_PLAN` → `APPROVAL` → `TERRAFORM_APPLY` → `RELEASE` → `COMPLETED`
 
Failure paths: `REJECTED / FAILED` (authentication, validation, Checkov, OPA) and `RECOVERY_REQUIRED` (apply failure where the final state cannot be confidently determined).
 
### Lock Mechanism (design snippet)
 
```text
Acquire: PutItem(lock_key, change_id, owner, status, created_at)
         ConditionExpression = "attribute_not_exists(lock_key)"
         on ConditionalCheckFailed -> state = WAITING_FOR_LOCK
 
Release: DeleteItem(lock_key)
         ConditionExpression = "change_id = :me"
```
 
### Example Policy (Rego)
 
```rego
package infra.change
 
deny contains msg if {
  input.environment == "production"
  not input.tags.owner
  msg := "production resources require an owner tag"
}
 
allow if count(deny) == 0
```
 
### Concurrency Example
 
1. `CHG-001` passes all checks and acquires the production lock via a conditional write.
2. `CHG-002` arrives, passes all earlier checks, but its conditional write fails, so it waits in `WAITING_FOR_LOCK`.
3. `CHG-001` plans, gets approval, applies and releases the lock (owner-checked).
4. `CHG-002` acquires the lock and continues.
---
 
## Features
 
- Cognito-based authentication and role-based access (Developer, Approver, Administrator)
- Request validation before the shared lock is consumed
- Checkov scan as a blocking stage
- OPA/Rego organisational policy as a blocking stage
- Atomic application-level lock using DynamoDB conditional writes
- Explicit waiting, failure and recovery states in Step Functions
- Approval gate before Terraform apply (self-approval blocked in the UI)
- Owner-checked lock release
- Audit trail with change ID and timestamp for every state transition
## Dashboard Screenshots
 
Add your screenshots to a `docs/screenshots/` folder and the links below will render.
 
| View | File |
|---|---|
| Dashboard | `docs/screenshots/dashboard.png` |
| Submit Change Request | `docs/screenshots/submit-change.png` |
| Approval Queue | `docs/screenshots/approval-queue.png` |
| Active Users and Locks | `docs/screenshots/active-users.png` |
| Audit Log | `docs/screenshots/audit-log.png` |
 
<!-- Example:
![Dashboard](docs/screenshots/dashboard.png)
-->
 
---
 
## Evaluation Design
 
Two conditions are compared:
 
- **Condition A:** uncoordinated parallel deployment (no lock)
- **Condition B:** locked concurrent workflow (DynamoDB + Step Functions)
**Six scenarios:** unauthorised access, insecure IaC, policy violation, concurrent requests, controlled deployment, no-locking baseline.
 
**Metrics:** state conflicts / race conditions, deployment failure rate, Checkov stage duration, OPA stage duration, lock wait time, full lifecycle time, state consistency after simultaneous deployments, audit completeness.
 
---
 
## Project Status
 
| Milestone | Status |
|---|---|
| Problem definition and objectives | Completed |
| Literature review and gap analysis | Completed |
| Architecture and workflow design | Completed |
| Poster and IEEE-format paper | Completed (results pending) |
| Implementation and integration | In progress (CP2) |
| Experiments and measured results | Planned (CP2) |
| Final paper submission | Planned (CP2) |
 
> **Note on results:** No measured results are reported yet. All result cells in the evaluation tables are marked "to be measured". This repository documents the design, controls and evaluation method for an AWS development sandbox. It does not claim production readiness or universal protection for every Terraform backend or provider failure.
 
---
 
## Scope and Limitations
 
- Designed for an AWS **development** environment (EC2, VPC, S3, IAM)
- Not a replacement for every Terraform backend lock, CI/CD control or enterprise change-management platform
- Out-of-band console changes are outside the workflow's control unless drift detection is added
- Automatic stale-lock detection and automatic rollback of partial changes are not implemented
- Not covered: network partitions, provider outages, Terraform provider defects
- No independent security review has been performed
## Future Work
 
- Complete the six-scenario experiments with run counts and statistical summaries
- Drift detection and automatic stale-lock detection
- Richer approval policies and notifications
- Immutable audit storage
- Finer-grained, resource-level lock keys
- Complete backend and React dashboard integration
- Independent security review and controlled pilot
---
 
## Repository Structure (suggested)
 
```
.
├── README.md
├── docs/
│   ├── screenshots/
│   ├── Final_Report.pdf
│   └── research_paper.pdf
├── frontend/          # React dashboard
├── lambda/            # validation, security-check, lock manager, audit functions
├── stepfunctions/     # state machine definition
├── terraform/         # target infrastructure and remote state
├── policies/          # OPA / Rego policies
├── checkov/           # Checkov configuration
└── experiments/
    ├── no-lock/
    ├── with-lock/
    └── results/
```
 
*Adjust this to match your actual folders.*
 
---
 
## References
 
1. HashiCorp, "State Locking," Terraform Documentation, 2026.
2. Amazon Web Services, "What is Step Functions?," AWS Documentation, 2026.
3. Amazon Web Services, "Conditional Writes and Condition Expressions," Amazon DynamoDB Developer Guide, 2026.
4. Bridgecrew, "Checkov: Infrastructure as Code Security Scanning," 2026.
5. Open Policy Agent, "Open Policy Agent Documentation," 2026.
6. Amazon Web Services, "Authentication with Amazon Cognito User Pools," 2026.
7. Amazon Web Services, "What is Amazon CloudWatch Logs?," 2026.
The full reference list is in the project report.
 
---
 
## Acknowledgement
 
The team thanks the faculty guide, **Dr. Adapa Gopi**, the Department of Computer Science and Engineering, and Koneru Lakshmaiah Education Foundation (Deemed to be University) for their guidance and support.
 
## Responsible AI-Tool Disclosure
 
AI-based tools were used as supplementary assistance for organising and refining documentation. All content is subject to review and verification by the team members against project records.
 
## License
 
Add a license (for example MIT) if you want others to reuse the code. For a university submission, confirm with your guide first.
 
