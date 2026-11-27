<div align="center">🛡️ SICM
Secure Infrastructure Change Management
Concurrent Workflow & State Locking for Terraform on AWS
<p>
<a href="#-project-at-a-glance"><img src="https://img.shields.io/badge/PROJECT-SICM-0B1020?style=for-the-badge&labelColor=111827" /></a>
<a href="#-architecture"><img src="https://img.shields.io/badge/AWS-CLOUD-FF9900?style=for-the-badge&logo=amazonaws&logoColor=white" /></a>
<a href="#-security-pipeline"><img src="https://img.shields.io/badge/SECURITY-DEFENCE--IN--DEPTH-00B8A9?style=for-the-badge" /></a>
<a href="#-concurrency-control"><img src="https://img.shields.io/badge/CONCURRENCY-LOCKED-7C3AED?style=for-the-badge" /></a>
</p><p>
<img src="https://img.shields.io/badge/Terraform-844FBA?style=flat-square&logo=terraform&logoColor=white" />
<img src="https://img.shields.io/badge/React-61DAFB?style=flat-square&logo=react&logoColor=111827" />
<img src="https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white" />
<img src="https://img.shields.io/badge/AWS%20Lambda-FF9900?style=flat-square&logo=awslambda&logoColor=white" />
<img src="https://img.shields.io/badge/Step%20Functions-FF9900?style=flat-square&logo=amazonaws&logoColor=white" />
<img src="https://img.shields.io/badge/DynamoDB-4053D6?style=flat-square&logo=amazondynamodb&logoColor=white" />
<img src="https://img.shields.io/badge/Checkov-00A98F?style=flat-square" />
<img src="https://img.shields.io/badge/OPA%20%2F%20Rego-7C3AED?style=flat-square" />
<img src="https://img.shields.io/badge/CloudWatch-FF4F8B?style=flat-square&logo=amazoncloudwatch&logoColor=white" />
</p>A governed infrastructure-change lifecycle that connects identity, validation, IaC security, policy enforcement, state locking, approval, Terraform execution and audit into one controlled workflow.


<table>
<tr>
<td align="center"><b>🔐 IDENTITY</b><br/>Cognito + IAM/RBAC</td>
<td align="center"><b>🛡️ SECURITY</b><br/>Checkov + OPA/Rego</td>
<td align="center"><b>🔒 CONCURRENCY</b><br/>DynamoDB Lock</td>
<td align="center"><b>⚙️ EXECUTION</b><br/>Terraform + AWS</td>
<td align="center"><b>📜 AUDIT</b><br/>CloudWatch</td>
</tr>
</table></div>🎯 Project at a Glance
<table>
<tr>
<td width="50%" valign="top">The Problem
Cloud infrastructure is increasingly changed through Infrastructure as Code (IaC). When multiple requests target the same infrastructure state concurrently, uncoordinated execution can create:
- ⚠️ stale plans
- ⚠️ state conflicts
- ⚠️ race conditions
- ⚠️ insecure IaC changes
- ⚠️ policy violations
- ⚠️ weak approval control
- ⚠️ incomplete audit trails
</td>
<td width="50%" valign="top">The SICM Approach
SICM places a controlled workflow around Terraform:

Authenticate → Authorize → Validate → Secure → Govern → Lock → Plan → Approve → Apply → Release → Audit

The key design principle is simple:
Invalid and unsafe changes should be rejected before they consume the shared infrastructure lock.

</td>
</tr>
</table>🧭 Quick Navigation
		
🏠 Overview	🏗️ Architecture	🔄 Workflow
🔐 Security	🔒 Concurrency	☁️ AWS
🖥️ Screenshots	🧪 Evaluation	🚀 Future Work


🏷️ Project Identity
<table>
<tr><th align="left">Field</th><th align="left">Details</th></tr>
<tr><td><b>Project</b></td><td>Secure Infrastructure Change Management Through Concurrent Workflow and State Locking</td></tr>
<tr><td><b>Institution</b></td><td>Koneru Lakshmaiah Education Foundation (Deemed to be University)</td></tr>
<tr><td><b>Department</b></td><td>Department of Computer Science and Engineering</td></tr>
<tr><td><b>Course</b></td><td>23IE4053A</td></tr>
<tr><td><b>Use-Case ID</b></td><td>CLOUD-238</td></tr>
<tr><td><b>Team</b></td><td>C2C-91</td></tr>
<tr><td><b>Cluster</b></td><td>Cluster A – Software Systems Engineering</td></tr>
<tr><td><b>Academic Year</b></td><td>2026–2027</td></tr>
<tr><td><b>Faculty Guide</b></td><td>Dr. Adapa Gopi</td></tr>
<tr><td><b>Submission</b></td><td>November 2026</td></tr>
</table>👥 Team
Member	University ID
Pasupuleti Vamshi Karthik	2300030965
Dasetty Kavya Sri	2300030159
Penti Sonika	2300030527


🖼️ Project Screenshots
The following visuals are extracted from the project report and included in this repository so that the project is visually understandable directly from GitHub.

01 · System Architecture
<p align="center">
<img src="docs/images/architecture.png" alt="Secure Infrastructure Change Management Architecture" width="92%" />
</p><div align="center">
<sub><b>Figure 1 — Proposed Secure Infrastructure Change-Management Architecture</b></sub>
</div>
02 · SICM Dashboard
<p align="center">
<img src="docs/images/dashboard.png" alt="SICM Dashboard" width="92%" />
</p><div align="center">
<sub><b>Figure 6 — Implementation Screenshot of the Secure Infrastructure Change Management (SICM) Dashboard</b></sub>
</div>
03 · Implementation Audit Log
<p align="center">
<img src="docs/images/audit-log.png" alt="SICM Audit Log" width="92%" />
</p><div align="center">
<sub><b>Figure 5 — Implementation Audit Log</b></sub>
</div>🏗️ Architecture
The system is intentionally layered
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
```
🔷 Architecture Layers
<table>
<tr>
<td width="16%" align="center"><b>01</b><br/>Presentation</td>
<td width="16%" align="center"><b>02</b><br/>Identity</td>
<td width="16%" align="center"><b>03</b><br/>Workflow</td>
<td width="16%" align="center"><b>04</b><br/>Security</td>
<td width="16%" align="center"><b>05</b><br/>Execution</td>
<td width="16%" align="center"><b>06</b><br/>Observability</td>
</tr>
<tr>
<td>React Dashboard</td>
<td>Cognito + IAM/RBAC</td>
<td>Lambda + Step Functions</td>
<td>Checkov + OPA + Lock</td>
<td>Terraform + AWS</td>
<td>CloudWatch</td>
</tr>
</table>🔄 Secure Change Lifecycle
```mermaid
stateDiagram-v2
    [*] --> SUBMITTED
    SUBMITTED --> VALIDATING
    VALIDATING --> SECURITY_CHECK
    VALIDATING --> REJECTED
    SECURITY_CHECK --> WAITING_FOR_LOCK: Security + policy pass
    SECURITY_CHECK --> REJECTED: Checkov / OPA failure
    WAITING_FOR_LOCK --> LOCK_ACQUIRED: Conditional write succeeds
    WAITING_FOR_LOCK --> WAITING_FOR_LOCK: Lock unavailable
    LOCK_ACQUIRED --> TERRAFORM_PLAN
    TERRAFORM_PLAN --> APPROVAL
    APPROVAL --> TERRAFORM_APPLY: Approved
    APPROVAL --> RELEASE: Denied
    TERRAFORM_APPLY --> RELEASE
    TERRAFORM_APPLY --> RECOVERY_REQUIRED: Failure / uncertain state
    RELEASE --> COMPLETED
    RECOVERY_REQUIRED --> RELEASE
    COMPLETED --> [*]
```
Workflow States
Stage	Purpose
SUBMITTED	Receive authenticated change request
VALIDATING	Check required fields and valid combinations
SECURITY_CHECK	Run Checkov and OPA/Rego controls
WAITING_FOR_LOCK	Hold when the target state is already locked
LOCK_ACQUIRED	Confirm exclusive application-level ownership
TERRAFORM_PLAN	Generate the proposed infrastructure plan
APPROVAL	Require authorized approval before Apply
TERRAFORM_APPLY	Execute approved infrastructure change
RELEASE	Release the lock with ownership verification
COMPLETED	Record successful lifecycle completion


🔐 Security Pipeline
The security model separates identity, IaC security, organization-specific policy and concurrency rather than treating them as one control.
```mermaid
flowchart LR
    A[👤 User] --> B[🔐 Cognito]
    B --> C[🛡️ IAM / RBAC]
    C --> D[✅ Request Validation]
    D --> E[🔍 Checkov]
    E --> F[📜 OPA / Rego]
    F --> G[🔒 DynamoDB Lock]
    G --> H[📋 Terraform Plan]
    H --> I[👤 Approval]
    I --> J[🚀 Apply]
    J --> K[📊 Audit]
```
Why two policy/security layers?
Control	Main role
Checkov	Detect known IaC security/configuration problems
OPA / Rego	Enforce organization-specific rules
IAM / RBAC	Control who may perform which actions
DynamoDB Lock	Coordinate competing infrastructure workflows
Approval Gate	Human authorization before Apply
CloudWatch	Operational visibility and audit events


🔒 Concurrency Control
The core problem
Without application-level coordination:
Request A ───────► Plan ───────► Apply
                         ↘
                          Shared State
                         ↗
Request B ───────► Plan ───────► Apply

              ❌ Race / Conflict Risk
With SICM:
Request A ──► Conditional Lock ──► LOCK_ACQUIRED ──► PLAN ──► APPLY ──► RELEASE

Request B ──► Conditional Lock ──► LOCK_UNAVAILABLE ──► WAITING_FOR_LOCK
DynamoDB Lock Concept
The design uses a conditional PutItem for acquisition and an ownership-conditioned delete for release.
{
  "lock_key": "development/ec2",
  "change_id": "CHG-001",
  "owner": "user-001",
  "status": "LOCKED",
  "created_at": "2026-11-27T10:00:00Z",
  "expires_at": "2026-11-27T10:30:00Z",
  "workflow_state": "LOCK_ACQUIRED"
}
Lock Safety Principle
The lock protects the shared target state, not malformed or rejected requests.

That is why validation, Checkov and OPA are placed before lock acquisition in the proposed workflow.
⚙️ Terraform Execution Path
Change Request
      │
      ▼
Validation
      │
      ▼
Checkov Security Scan
      │
      ▼
OPA / Rego Policy
      │
      ▼
DynamoDB Lock
      │
      ▼
terraform plan
      │
      ▼
Approval Gate
      │
      ▼
terraform apply
      │
      ▼
Ownership-Checked Release
      │
      ▼
CloudWatch Audit
The project does not replace Terraform. It provides a controlled lifecycle around Terraform execution.
☁️ AWS Services
<table>
<tr><th>Service</th><th>Role in SICM</th></tr>
<tr><td>🔐 <b>Amazon Cognito</b></td><td>User authentication</td></tr>
<tr><td>🛡️ <b>AWS IAM</b></td><td>Authorization and least-privilege access</td></tr>
<tr><td>🌐 <b>API Gateway</b></td><td>Authenticated change-request entry point</td></tr>
<tr><td>⚡ <b>AWS Lambda</b></td><td>Validation, security, locking and audit workflow tasks</td></tr>
<tr><td>🔄 <b>Step Functions</b></td><td>Explicit workflow orchestration, waits, retries and failure states</td></tr>
<tr><td>🔒 <b>DynamoDB</b></td><td>Application-level conditional-write lock</td></tr>
<tr><td>📊 <b>CloudWatch</b></td><td>Logs, timestamps, metrics and audit events</td></tr>
<tr><td>🖥️ <b>EC2</b></td><td>Target infrastructure resource</td></tr>
<tr><td>🌐 <b>VPC</b></td><td>Target networking infrastructure</td></tr>
<tr><td>🪣 <b>S3</b></td><td>Target cloud resource</td></tr>
</table>🧩 Technology Stack
Layer	Technologies
🎨 Frontend	React
☁️ Cloud	AWS
🔐 Identity	Amazon Cognito, AWS IAM, application RBAC
⚡ Backend	API Gateway, Lambda
🔄 Orchestration	AWS Step Functions
🔒 State Coordination	Amazon DynamoDB
🛡️ IaC Security	Checkov
📜 Policy as Code	Open Policy Agent, Rego
🏗️ Infrastructure	Terraform
📊 Monitoring	Amazon CloudWatch
🔁 Automation	GitHub Actions


🖥️ Dashboard & Audit Model
The dashboard is intended to expose the operational state of each change without giving the React client unrestricted AWS permissions.
┌──────────────────────────────────────────────────────────────┐
│                     SICM DASHBOARD                           │
├──────────────────────────────────────────────────────────────┤
│  CHANGE ID     RESOURCE     STATE             OWNER           │
│  ─────────────────────────────────────────────────────────── │
│  CHG-001       EC2          APPROVAL          user-001        │
│  CHG-002       VPC          WAITING_FOR_LOCK  user-002        │
│  CHG-003       S3           SECURITY_CHECK   user-003        │
├──────────────────────────────────────────────────────────────┤
│  Security Findings     Policy Decision     Lock Owner         │
│  Terraform Plan        Approval State      Audit Timeline     │
└──────────────────────────────────────────────────────────────┘
Audit trail
Every lifecycle event is associated with a change identifier and timestamps so that the request can be followed from submission through infrastructure outcome.
CHG-001
 │
 ├── SUBMITTED
 ├── VALIDATING
 ├── SECURITY_CHECK
 ├── LOCK_ACQUIRED
 ├── TERRAFORM_PLAN
 ├── APPROVAL
 ├── TERRAFORM_APPLY
 ├── RELEASE
 └── COMPLETED
📋 Functional Requirements
ID	Requirement
REQ-F01	Authenticate users through Amazon Cognito before accepting a change request.
REQ-F02	Authorize actions using AWS IAM and application-level RBAC.
REQ-F03	Prevent the React client from receiving unrestricted AWS permissions.
REQ-F04	Validate resource type, action, environment and target state.
REQ-F05	Reject invalid requests before consuming the shared lock.
REQ-F06	Scan Terraform configuration using Checkov and block Apply on failure.
REQ-F07	Evaluate structured requests using OPA/Rego policies.
REQ-F08	Acquire the target-state lock using a DynamoDB conditional write.
REQ-F09	Move competing requests to WAITING_FOR_LOCK when acquisition fails.
REQ-F10	Acquire the lock before generating the Terraform plan.
REQ-F11	Model the lifecycle through explicit Step Functions states.
REQ-F12	Apply an approval gate before Terraform Apply.
REQ-F13	Release the lock after Apply with ownership verification.
REQ-F14	Handle Terraform failure and mark recovery as required when final state is uncertain.
REQ-F15	Record workflow events in CloudWatch using change IDs and timestamps.


🧪 Evaluation Plan
The report defines six principal scenarios:
#	Scenario	What it checks
01	🔐 Unauthorized access	Authentication and authorization controls
02	🛡️ Insecure IaC	Checkov security blocking
03	📜 Policy violation	OPA/Rego denial behavior
04	🔒 Concurrent requests	Locking and waiting behavior
05	🚀 Controlled deployment	Complete governed lifecycle
06	⚔️ No-locking baseline	Comparison against uncoordinated execution


Metrics defined by the project
State Conflicts
Failure Rate
Checkov Duration
OPA Duration
Lock Wait Time
Total Lifecycle Duration
Final State Consistency
Audit Completeness
Research integrity: the report states that the reproducibility record is to be completed when experiments are executed. This README therefore does not invent benchmark values or percentage improvements.

🧱 Failure & Recovery
```mermaid
flowchart TD
    A[Change Request] --> B[Validation]
    B -->|Invalid| X[❌ Reject]
    B --> C[Checkov + OPA]
    C -->|Failed| X
    C --> D[Lock]
    D -->|Unavailable| W[⏳ Waiting]
    W --> D
    D --> E[Terraform Plan]
    E --> F[Approval]
    F -->|Denied| R[🔓 Release]
    F -->|Approved| G[Terraform Apply]
    G -->|Success| R
    G -->|Failure / uncertain state| H[⚠️ Recovery Required]
    H --> R
    R --> I[📊 Audit]
    I --> J[✅ Completed / Recorded]
```
The design explicitly includes recovery handling because a failed Terraform operation after lock acquisition may leave uncertainty about the final infrastructure state.
🗂️ Repository Structure
secure-infrastructure-change-management/
│
├── README.md
│
├── frontend/
│   └── react-dashboard/
│
├── backend/
│   ├── lambda/
│   │   ├── validation/
│   │   ├── security/
│   │   ├── policy/
│   │   └── lock/
│   │
│   └── step-functions/
│
├── terraform/
│   ├── modules/
│   ├── environments/
│   └── main.tf
│
├── security/
│   ├── checkov/
│   └── opa/
│       └── policies/
│
├── infrastructure/
│   ├── iam/
│   ├── dynamodb/
│   └── api-gateway/
│
├── tests/
│
└── docs/
    └── images/
        ├── architecture.png
        ├── dashboard.png
        └── audit-log.png
🛠️ Build & Integration Order
The report proposes an incremental implementation order:
```mermaid
flowchart LR
    A[IAM + AWS Resources]
    B[Terraform + Remote State]
    C[DynamoDB Lock Manager]
    D[Lambda + API Gateway]
    E[Step Functions]
    F[Cognito + Authorization]
    G[Checkov]
    H[OPA]
    I[CloudWatch]
    J[React Dashboard]

    A --> B --> C --> D --> E --> F --> G --> H --> I --> J
```
This sequencing allows individual controls to be tested before the complete lifecycle is exercised.
🎯 Key Design Decisions
Decision	Why it matters
Step Functions instead of one monolithic Lambda	Makes waits, retries, timeouts and failures explicit.
Security + policy before lock acquisition	Prevents invalid changes from occupying the shared lock.
DynamoDB conditional write	Provides atomic application-level lock acquisition.
Checkov + OPA separation	Separates known IaC security checks from organization-specific policy.
No direct AWS permissions in React	Keeps cloud operations behind controlled backend IAM roles.
Ownership-checked release	Reduces the risk of releasing another request's lock.


🔬 Research Contribution
The project is positioned around a specific integration gap:
Existing tools provide identity, IaC security, policy enforcement, infrastructure provisioning, concurrency primitives and workflow capabilities individually. SICM connects them into one governed change lifecycle around Terraform on AWS.

The contribution can be visualized as:
       IDENTITY
          ↓
    AUTHORIZATION
          ↓
     VALIDATION
          ↓
      CHECKOV
          ↓
       OPA/REGO
          ↓
    STATE LOCKING
          ↓
     PLAN / DIFF
          ↓
      APPROVAL
          ↓
        APPLY
          ↓
       RELEASE
          ↓
        AUDIT
The design prioritizes implementability with managed AWS services and measurable control over concurrency and security rather than attempting to replace Terraform or enterprise change-management platforms.
⚠️ Scope & Boundaries
✅ In Scope
- Authentication and authorization
- Change-request validation
- Checkov IaC security scanning
- OPA/Rego policy enforcement
- DynamoDB application-level locking
- Step Functions workflow orchestration
- Terraform Plan / Approval / Apply lifecycle
- EC2, VPC, S3 and IAM target resources
- CloudWatch logging and audit
- Controlled comparison with an uncoordinated baseline
❌ Not Claimed
- Universal replacement for Terraform backend locking
- Replacement for enterprise change-management platforms
- Production-scale multi-account deployment
- Automatic rollback of every partial infrastructure change
- Complete coverage of network partitions or provider outages
- Final performance benchmark results before experiments are completed
🚧 Current Status
Area	Status
Problem definition	✅ Completed
Objectives & requirements	✅ Completed
Architecture & workflow design	✅ Completed
Security/control design	✅ Completed
Report & documentation	✅ Completed
Implementation & integration	🔄 In progress / planned by report
Experiments	⏳ Planned
Measured benchmark results	⏳ Not yet recorded


🚀 Future Work
<table>
<tr>
<td>🔹 Stale-lock detection</td>
<td>🔹 Infrastructure drift detection</td>
</tr>
<tr>
<td>🔹 Richer approval policies</td>
<td>🔹 Notifications</td>
</tr>
<tr>
<td>🔹 Immutable audit storage</td>
<td>🔹 Granular resource locks</td>
</tr>
<tr>
<td>🔹 Complete Spring Boot + React integration</td>
<td>🔹 Independent security review</td>
</tr>
<tr>
<td>🔹 Controlled pilot deployment</td>
<td>🔹 Complete reproducibility record</td>
</tr>
</table>💡 Example Decision Rules
Condition	Decision
Checkov fails	🛑 Display security issues and block deployment
OPA denies	🛑 Display policy violations and block deployment
Lock unavailable	⏳ Enter WAITING_FOR_LOCK
Lock acquired	🔒 Continue to Terraform Plan
Plan approved	🚀 Continue to Apply
Apply complete	🔓 Release lock
Apply fails / state uncertain	⚠️ Recovery required


📜 Audit Philosophy
SICM treats auditability as part of the workflow rather than as an afterthought.

Every important transition can be associated with:
Change ID
Requester
Resource
Action
Environment
Workflow State
Security Decision
Policy Decision
Lock Owner
Terraform Plan
Approval
Execution Result
Timestamp
This makes it possible to reconstruct the lifecycle of a change and support the project's evaluation metrics.
🌱 Sustainability / SDG Relevance
The project has an indirect relationship with:
🏗️ SDG 9 — Industry, Innovation and Infrastructure
Through more controlled and reliable digital infrastructure operations.
⚖️ SDG 16 — Peace, Justice and Strong Institutions
Through accountable workflow decisions, traceability and auditable infrastructure changes.
These are project-relevance mappings, not measured SDG impact claims.

👨‍💻 Team
<div align="center">👤 Member	🎓 University ID
Pasupuleti Vamshi Karthik	2300030965
Dasetty Kavya Sri	2300030159
Penti Sonika	2300030527


Guided by
Dr. Adapa Gopi
Department of Computer Science and Engineering
Koneru Lakshmaiah Education Foundation
</div><div align="center">🛡️ SECURE INFRASTRUCTURE CHANGE MANAGEMENT
Concurrent Workflow & State Locking for Terraform on AWS
<p>
<img src="https://img.shields.io/badge/SECURE-BY--DESIGN-00B8A9?style=for-the-badge" />
<img src="https://img.shields.io/badge/CONCURRENT-BY--CONTROL-7C3AED?style=for-the-badge" />
<img src="https://img.shields.io/badge/AUDITABLE-BY--WORKFLOW-FF4F8B?style=for-the-badge" />
</p>KLU • CSE • Cloud Infrastructure Engineering • 2026–2027
</div>
