<!-- ==================== HERO BANNER ==================== -->

<div align="center">

<img width="100%" src="https://capsule-render.vercel.app/api?type=waving&color=0:090F1C,35:1E3A8A,70:0F766E,100:F59E0B&height=250&section=header&text=SICM&fontSize=95&fontColor=FFFFFF&animation=fadeIn&fontAlignY=35&desc=Secure%20Infrastructure%20Change%20Management&descAlignY=60&descSize=19"/>

<img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=20&pause=1000&color=14B8A6&center=true&vCenter=true&width=750&lines=Secure+Infrastructure+by+Design;Concurrent+Workflow+Orchestration;Distributed+State+Locking;Automated+Security+and+Policy+Enforcement;Validate.+Lock.+Approve.+Deploy." alt="SICM Introduction"/>

### Secure Infrastructure Change Management Through Concurrent Workflow and State Locking

<p>
<img src="https://img.shields.io/badge/DOMAIN-Cloud%20Infrastructure-F59E0B?style=for-the-badge"/>
<img src="https://img.shields.io/badge/SECURITY-DevSecOps-0F766E?style=for-the-badge"/>
<img src="https://img.shields.io/badge/PLATFORM-AWS-2563EB?style=for-the-badge"/>
</p>

<p>
<img src="https://img.shields.io/badge/Architecture-Serverless-7C3AED?style=flat-square"/>
<img src="https://img.shields.io/badge/Concurrency-State%20Locking-0891B2?style=flat-square"/>
<img src="https://img.shields.io/badge/Infrastructure-Terraform-844FBA?style=flat-square"/>
<img src="https://img.shields.io/badge/Academic%20Year-2026--2027-334155?style=flat-square"/>
</p>

**Validate · Secure · Lock · Approve · Deploy · Audit**

[Overview](#-project-overview) •
[Features](#-core-features) •
[Architecture](#-system-architecture) •
[Workflow](#-workflow-lifecycle) •
[Testing](#-testing-and-validation) •
[Team](#-project-team)

</div>

---

<!-- ==================== OVERVIEW ==================== -->

## 🌐 Project Overview

**Secure Infrastructure Change Management (SICM)** is an AWS-based cloud infrastructure governance framework designed to manage concurrent infrastructure changes securely through Infrastructure as Code, distributed state locking, automated security validation and controlled workflow orchestration.

Modern cloud environments involve multiple developers and automated systems attempting to modify shared infrastructure simultaneously. Without proper coordination, these operations can introduce race conditions, state conflicts, unauthorized modifications and inconsistent infrastructure.

SICM addresses these challenges by integrating identity verification, security scanning, policy enforcement, application-level state locking, human approval and centralized auditing into a single governed infrastructure change lifecycle.

> [!IMPORTANT]
> **Security before locking. Locking before planning. Approval before deployment.**
>
> Every infrastructure change must follow a controlled and auditable lifecycle.

---

<!-- ==================== PROJECT IDENTITY ==================== -->

## 📌 Project at a Glance

<div align="center">

| Project Attribute | Details |
| :--- | :--- |
| Project Name | Secure Infrastructure Change Management |
| Short Name | SICM |
| Project Domain | Cloud Infrastructure Engineering |
| Project Type | Final-Year Engineering Capstone |
| Cloud Platform | Amazon Web Services |
| Infrastructure Tool | Terraform |
| Workflow Engine | AWS Step Functions |
| Locking Mechanism | Amazon DynamoDB Conditional Writes |
| Security Engine | Checkov |
| Policy Engine | Open Policy Agent |
| Use Case ID | CLOUD-238 |
| Team Number | C2C-91 |
| Course Code | 23IE4053A |
| Academic Year | 2026–2027 |

</div>

---

<!-- ==================== PROBLEM STATEMENT ==================== -->

## 🚨 Problem Statement

Traditional infrastructure provisioning workflows face several challenges when multiple users or automation pipelines operate on shared cloud environments.

| Challenge | Potential Impact |
| :--- | :--- |
| Concurrent infrastructure changes | Race conditions and conflicting operations |
| Terraform state conflicts | Inconsistent infrastructure state |
| Outdated Terraform plans | Unexpected resource modifications |
| Unauthorized access | Unapproved infrastructure changes |
| Insecure configurations | Cloud security vulnerabilities |
| Policy violations | Organizational compliance failures |
| Missing approval mechanisms | Uncontrolled deployments |
| Insufficient audit trails | Reduced accountability and traceability |

SICM proposes a unified framework to coordinate these controls rather than treating them as independent processes.

---

<!-- ==================== OBJECTIVES ==================== -->

## 🎯 Project Objectives

- Analyze existing infrastructure change-management approaches and identify their limitations.
- Design a unified, secure infrastructure change lifecycle.
- Coordinate concurrent Terraform operations using distributed state locking.
- Integrate automated security scanning and organizational policy enforcement.
- Prevent unauthorized and unapproved infrastructure changes.
- Provide centralized workflow monitoring and auditability.
- Evaluate controlled workflows against an uncoordinated parallel-deployment baseline.

---

<!-- ==================== FEATURES ==================== -->

## ✨ Core Features

<table>
<tr>
<td width="50%" valign="top">

### 🔐 Identity and Access Management

Amazon Cognito authentication combined with AWS IAM and role-based access control.

<img src="https://img.shields.io/badge/ACCESS-IDENTITY%20BASED-2563EB?style=flat-square"/>

</td>
<td width="50%" valign="top">

### 🔒 Distributed State Locking

DynamoDB conditional writes coordinate exclusive ownership of shared infrastructure state.

<img src="https://img.shields.io/badge/STATE-LOCK%20CONTROL-0D9488?style=flat-square"/>

</td>
</tr>

<tr>
<td valign="top">

### 🔍 Automated Security Scanning

Checkov evaluates Terraform configurations for known infrastructure security misconfigurations.

<img src="https://img.shields.io/badge/SECURITY-AUTOMATED%20SCAN-F59E0B?style=flat-square"/>

</td>
<td valign="top">

### 🛡️ Policy-as-Code Enforcement

Open Policy Agent and Rego evaluate infrastructure requests against organizational policies.

<img src="https://img.shields.io/badge/POLICY-ENFORCEMENT-7C3AED?style=flat-square"/>

</td>
</tr>

<tr>
<td valign="top">

### ⚙️ Workflow Orchestration

AWS Step Functions coordinates lifecycle states, waiting conditions, retries and failure paths.

<img src="https://img.shields.io/badge/WORKFLOW-ORCHESTRATED-DB2777?style=flat-square"/>

</td>
<td valign="top">

### ✅ Human Approval Gate

Terraform plans must receive explicit approval before infrastructure changes are applied.

<img src="https://img.shields.io/badge/DEPLOYMENT-APPROVAL%20BASED-059669?style=flat-square"/>

</td>
</tr>

<tr>
<td valign="top">

### 📊 Interactive Dashboard

A React-based interface for submitting change requests and viewing workflow information.

<img src="https://img.shields.io/badge/DASHBOARD-INTERACTIVE-0891B2?style=flat-square"/>

</td>
<td valign="top">

### 📋 Centralized Auditing

Amazon CloudWatch records workflow events, timestamps and infrastructure change identifiers.

<img src="https://img.shields.io/badge/AUDIT-TRACEABLE-475569?style=flat-square"/>

</td>
</tr>
</table>

---

<!-- ==================== TECHNOLOGY STACK ==================== -->

## 🛠️ Technology Stack

<div align="center">

### Frontend

<img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB"/>
<img src="https://img.shields.io/badge/JavaScript%20Ecosystem-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black"/>

### Cloud Platform

<img src="https://img.shields.io/badge/Amazon%20Web%20Services-232F3E?style=for-the-badge&logo=amazonwebservices&logoColor=FF9900"/>

### AWS Services

<img src="https://img.shields.io/badge/AWS%20Lambda-FF9900?style=for-the-badge"/>
<img src="https://img.shields.io/badge/API%20Gateway-A855F7?style=for-the-badge"/>
<img src="https://img.shields.io/badge/Step%20Functions-DB2777?style=for-the-badge"/>
<img src="https://img.shields.io/badge/DynamoDB-2563EB?style=for-the-badge"/>
<img src="https://img.shields.io/badge/Amazon%20Cognito-DD344C?style=for-the-badge"/>
<img src="https://img.shields.io/badge/AWS%20IAM-B91C1C?style=for-the-badge"/>
<img src="https://img.shields.io/badge/CloudWatch-9333EA?style=for-the-badge"/>

### Infrastructure as Code

<img src="https://img.shields.io/badge/Terraform-844FBA?style=for-the-badge&logo=terraform&logoColor=white"/>

### Security and Compliance

<img src="https://img.shields.io/badge/Checkov-0F766E?style=for-the-badge"/>
<img src="https://img.shields.io/badge/Open%20Policy%20Agent-4338CA?style=for-the-badge&logo=openpolicyagent&logoColor=white"/>
<img src="https://img.shields.io/badge/Rego-0891B2?style=for-the-badge"/>
<img src="https://img.shields.io/badge/RBAC-DC2626?style=for-the-badge"/>

### DevOps and Version Control

<img src="https://img.shields.io/badge/GitHub%20Actions-2088FF?style=for-the-badge&logo=githubactions&logoColor=white"/>
<img src="https://img.shields.io/badge/Git-F05032?style=for-the-badge&logo=git&logoColor=white"/>
<img src="https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white"/>

</div>

---

<!-- ==================== ARCHITECTURE ==================== -->

## 🏗️ System Architecture

```mermaid
flowchart TD

    U["Developer / Approver / Administrator"]
    UI["React Dashboard"]
    C["Amazon Cognito"]
    IAM["AWS IAM / RBAC"]
    API["Amazon API Gateway"]
    L["AWS Lambda Change Manager"]
    SF["AWS Step Functions"]

    U --> UI
    UI --> C
    C --> IAM
    IAM --> API
    API --> L
    L --> SF

    SF --> V["Request Validation"]
    V --> CH["Checkov Security Scan"]
    CH --> OPA["OPA / Rego Policy Engine"]
    OPA --> DB["DynamoDB Lock Manager"]

    DB --> TF["Terraform Plan"]
    TF --> AP{"Human Approval"}
    AP -->|Approved| APPLY["Terraform Apply"]
    AP -->|Denied| REL["Owner-Checked Lock Release"]

    APPLY --> AWS["AWS Infrastructure"]
    APPLY --> REL
    REL --> DONE["Workflow Completion"]

    SF -. Audit Events .-> CW["Amazon CloudWatch"]
    APPLY -. Execution Logs .-> CW
    REL -. Lock Events .-> CW

    classDef presentation fill:#1E40AF,stroke:#60A5FA,color:#FFFFFF
    classDef identity fill:#991B1B,stroke:#F87171,color:#FFFFFF
    classDef workflow fill:#6D28D9,stroke:#C4B5FD,color:#FFFFFF
    classDef security fill:#0F766E,stroke:#2DD4BF,color:#FFFFFF
    classDef lock fill:#075985,stroke:#38BDF8,color:#FFFFFF
    classDef terraform fill:#92400E,stroke:#FBBF24,color:#FFFFFF
    classDef complete fill:#047857,stroke:#34D399,color:#FFFFFF

    class U,UI presentation
    class C,IAM identity
    class API,L,SF workflow
    class V,CH,OPA security
    class DB,REL lock
    class TF,AP,APPLY,AWS terraform
    class DONE,CW complete
```

### Architectural Layers

| Layer | Components | Responsibility |
| :--- | :--- | :--- |
| Presentation | React | User interaction and workflow visibility |
| Identity and API | Cognito, IAM, API Gateway | Authentication, authorization and request ingress |
| Workflow | Lambda, Step Functions | Validation and lifecycle orchestration |
| Security | Checkov, OPA, Rego | Security scanning and policy enforcement |
| Concurrency | DynamoDB | Exclusive application-level state ownership |
| Execution | Terraform | Infrastructure planning and deployment |
| Observability | CloudWatch | Logs, metrics and audit events |

---

<!-- ==================== WORKFLOW ==================== -->

## 🔄 Workflow Lifecycle

The framework follows an ordered state machine to coordinate infrastructure changes.

```mermaid
flowchart TD

    A["SUBMITTED"] --> B["VALIDATING"]
    B --> C{"Valid Request?"}

    C -->|No| X["REJECTED"]
    C -->|Yes| D["SECURITY_CHECK"]

    D --> E{"Checkov and OPA Passed?"}

    E -->|No| X
    E -->|Yes| F{"Lock Available?"}

    F -->|No| G["WAITING_FOR_LOCK"]
    G -->|Retry| F

    F -->|Yes| H["LOCK_ACQUIRED"]
    H --> I["TERRAFORM_PLAN"]
    I --> J{"Plan Successful?"}

    J -->|No| R["Owner-Checked Cleanup"]
    J -->|Yes| K["APPROVAL"]

    K -->|Denied| R
    K -->|Approved| L["TERRAFORM_APPLY"]

    L --> M{"Apply Successful?"}

    M -->|Yes| N["RELEASE"]
    N --> O["COMPLETED"]

    M -->|No| P["RECOVERY_REQUIRED"]
    P --> Q["Inspect State and Lock Ownership"]

    R --> X

    classDef normal fill:#1E40AF,stroke:#60A5FA,color:#FFFFFF
    classDef decision fill:#92400E,stroke:#FBBF24,color:#FFFFFF
    classDef waiting fill:#6D28D9,stroke:#C4B5FD,color:#FFFFFF
    classDef success fill:#047857,stroke:#34D399,color:#FFFFFF
    classDef failure fill:#991B1B,stroke:#F87171,color:#FFFFFF

    class A,B,D,H,I,K,L,N normal
    class C,E,F,J,M decision
    class G waiting
    class O success
    class X,P,Q,R failure
```

### Workflow States

| State | Description |
| :--- | :--- |
| `SUBMITTED` | Infrastructure change request received |
| `VALIDATING` | Request parameters and permissions checked |
| `SECURITY_CHECK` | Checkov and OPA security gates evaluated |
| `WAITING_FOR_LOCK` | Shared infrastructure state is currently occupied |
| `LOCK_ACQUIRED` | Exclusive application-level ownership established |
| `TERRAFORM_PLAN` | Proposed infrastructure changes generated |
| `APPROVAL` | Human review and authorization required |
| `TERRAFORM_APPLY` | Approved infrastructure changes executed |
| `RELEASE` | Lock ownership verified and lock released |
| `COMPLETED` | Workflow successfully completed |
| `REJECTED` | Request rejected by an earlier control |
| `RECOVERY_REQUIRED` | Infrastructure or lock state requires investigation |

---

<!-- ==================== CONCURRENCY ==================== -->

## 🔒 Concurrent Workflow and State Locking

The central design contribution of SICM is the coordination of concurrent infrastructure requests through an application-level distributed lock.

Amazon DynamoDB conditional writes are used to ensure that competing workflows cannot simultaneously acquire the same logical state lock.

### Concurrent Request Scenario

```mermaid
sequenceDiagram

    participant A as CHG-001
    participant B as CHG-002
    participant D as DynamoDB
    participant T as Terraform

    Note over A,B: Both requests pass security and policy validation

    A->>D: Request lock for shared state
    D-->>A: LOCK_ACQUIRED

    B->>D: Request same state lock
    D-->>B: Conditional write failed

    Note over B,D: WAITING_FOR_LOCK

    A->>T: Generate Terraform plan
    Note over A,T: Human approval required
    A->>T: Apply approved plan
    T-->>A: Execution result

    A->>D: Release lock with owner check
    D-->>A: Lock released

    B->>D: Retry conditional lock acquisition
    D-->>B: LOCK_ACQUIRED

    B->>T: Generate fresh Terraform plan
    Note over B,T: Human approval required
    B->>T: Apply approved plan
    T-->>B: Execution result

    B->>D: Release lock with owner check
```

### Why State Locking Matters

- Coordinates competing infrastructure changes.
- Prevents simultaneous ownership of the same application-level lock.
- Allows waiting workflows to generate fresh plans after acquiring ownership.
- Makes concurrency conditions observable.
- Provides traceable lock ownership.
- Reduces the risk of conflicting operations within the governed workflow.

> [!NOTE]
> Application-level locking complements Terraform backend state locking. It does not replace every backend protection or guarantee safety against out-of-band infrastructure changes.

---

<!-- ==================== DATA MODEL ==================== -->

## 🗃️ Distributed Lock Data Model

The DynamoDB lock record is designed to maintain ownership information for each infrastructure target.

| Attribute | Data Type | Description |
| :--- | :--- | :--- |
| `lock_key` | String | Unique logical infrastructure state identifier |
| `change_id` | String | Associated change request identifier |
| `owner` | String | Identity or workflow execution owning the lock |
| `status` | String | Current lock status |
| `created_at` | Number | Lock creation timestamp |
| `expires_at` | Number | Proposed expiration metadata |
| `recovery` | String | Recovery-related information |

### Illustrative Lock Record

```json
{
  "lock_key": "development/shared-infrastructure",
  "change_id": "CHG-001",
  "owner": "workflow-execution-001",
  "status": "LOCKED",
  "created_at": 1795737600
}
```

### Lock Management Rules

- Lock acquisition uses an atomic conditional write.
- Only one workflow may own a particular lock key.
- Competing requests enter a waiting state.
- Terraform planning begins only after lock acquisition.
- Lock release must verify ownership.
- Uncertain infrastructure outcomes require recovery review.

Automatic stale-lock recovery remains a future enhancement.

---

<!-- ==================== SECURITY ==================== -->

## 🛡️ Security and Governance

SICM adopts a defense-in-depth approach by combining multiple independent security controls.

```mermaid
flowchart LR

    A["Authentication"] --> B["Authorization"]
    B --> C["Request Validation"]
    C --> D["Checkov"]
    D --> E["OPA / Rego"]
    E --> F["State Lock"]
    F --> G["Approval"]
    G --> H["Deployment"]

    classDef identity fill:#991B1B,stroke:#F87171,color:#FFFFFF
    classDef security fill:#0F766E,stroke:#2DD4BF,color:#FFFFFF
    classDef governance fill:#6D28D9,stroke:#C4B5FD,color:#FFFFFF
    classDef success fill:#047857,stroke:#34D399,color:#FFFFFF

    class A,B identity
    class C,D,E security
    class F,G governance
    class H success
```

| Security Control | Purpose |
| :--- | :--- |
| Amazon Cognito | Verify user identity |
| IAM and RBAC | Restrict unauthorized operations |
| Lambda Validation | Reject malformed change requests |
| Checkov | Detect known IaC misconfigurations |
| OPA / Rego | Enforce organizational policies |
| DynamoDB | Coordinate shared-state ownership |
| Human Approval | Prevent unapproved deployment |
| CloudWatch | Record security and workflow events |

### Example Policy Controls

- Restrict unrestricted SSH access.
- Require encryption for production S3 storage.
- Enforce approved AWS regions.
- Restrict unauthorized EC2 instance types.
- Require mandatory infrastructure tags.
- Prevent deployment when required security checks fail.

---

<!-- ==================== ACCESS CONTROL ==================== -->

## 👥 Role-Based Access Control

| Capability | Developer | Approver | Administrator |
| :--- | :---: | :---: | :---: |
| Submit change requests | Yes | Role dependent | Role dependent |
| View workflow status | Yes | Yes | Yes |
| Inspect Terraform plans | Yes | Yes | Yes |
| Approve infrastructure changes | No | Yes | Policy dependent |
| Manage organizational policies | No | No | Yes |
| Manage access permissions | No | No | Yes |
| Direct unrestricted deployment | No | No | Not granted by default |

The React client does not receive unrestricted AWS permissions. Infrastructure operations are performed through controlled backend IAM roles.

---

<!-- ==================== DASHBOARD ==================== -->

## 🖥️ Infrastructure Management Dashboard

The React dashboard provides a centralized interface for interacting with the infrastructure change-management workflow.

<table>
<tr>
<td width="50%">

### 📊 Dashboard Overview

Centralized visibility into infrastructure change requests and workflow activity.

</td>
<td width="50%">

### 📝 Submit Change Request

Structured infrastructure requests containing resource type, action, environment and target state.

</td>
</tr>
<tr>
<td>

### 🔐 Active Users and Sessions

Visibility into user identity, access roles and session information.

</td>
<td>

### 📋 Approval Management

Review of proposed infrastructure changes before authorized execution.

</td>
</tr>
<tr>
<td>

### 🔒 Lock Monitoring

Visibility into lock ownership and waiting infrastructure requests.

</td>
<td>

### 📜 Audit Logs

Traceable workflow events and infrastructure change history.

</td>
</tr>
</table>

The project report includes screenshots of the Active Users and Sessions interface and the Submit Change Request interface.

---

<!-- ==================== AWS INFRASTRUCTURE ==================== -->

## ☁️ AWS Infrastructure

The framework targets selected AWS resources within a controlled development environment.

| AWS Service | Responsibility |
| :--- | :--- |
| Amazon EC2 | Virtual compute infrastructure |
| Amazon VPC | Virtual network infrastructure |
| Amazon S3 | Object storage |
| AWS IAM | Identity and permission management |
| Amazon DynamoDB | Distributed lock records |
| Amazon Cognito | User authentication |
| Amazon API Gateway | API request management |
| AWS Lambda | Modular backend operations |
| AWS Step Functions | Workflow state management |
| Amazon CloudWatch | Monitoring and audit logging |

<div align="center">

<img src="https://img.shields.io/badge/AWS-EC2-FF9900?style=for-the-badge"/>
<img src="https://img.shields.io/badge/AWS-VPC-8B5CF6?style=for-the-badge"/>
<img src="https://img.shields.io/badge/AWS-S3-16A34A?style=for-the-badge"/>
<img src="https://img.shields.io/badge/AWS-IAM-DC2626?style=for-the-badge"/>

</div>

---

<!-- ==================== COMPARISON ==================== -->

## 📈 Comparison with Existing Approaches

| Capability | Direct Terraform | Backend Locking | CI/CD with Scanners | SICM Design |
| :--- | :---: | :---: | :---: | :---: |
| Infrastructure provisioning | Yes | Yes | Yes | Yes |
| Application-level state locking | No | No | Varies | Yes |
| Integrated security scanning | Optional | No | Yes | Yes |
| Organizational policy enforcement | Optional | No | Varies | Yes |
| Explicit waiting states | No | Limited | Varies | Yes |
| Human approval gate | Manual | No | Varies | Yes |
| Unified lifecycle auditing | Limited | Limited | Varies | Yes |
| Coordinated workflow orchestration | No | No | Varies | Yes |

This comparison describes architectural capabilities and does not represent measured performance results.

---

<!-- ==================== GETTING STARTED ==================== -->

## 🚀 Getting Started

### Prerequisites

The proposed framework uses the following tools and services:

| Requirement | Purpose |
| :--- | :--- |
| Git | Source control |
| Node.js and npm | React frontend development |
| AWS CLI | AWS configuration and management |
| Terraform | Infrastructure planning and provisioning |
| Checkov | Infrastructure security scanning |
| Open Policy Agent | Policy evaluation |
| AWS Development Account | Controlled integration environment |

### Verify the Toolchain

```bash
git --version
node --version
npm --version
aws --version
terraform version
checkov --version
opa version
```

### Configuration and Integration Order

1. Configure an authorized AWS development environment.
2. Establish least-privilege IAM roles.
3. Configure Amazon Cognito authentication.
4. Create the DynamoDB lock-table configuration.
5. Configure API Gateway and Lambda modules.
6. Prepare Checkov security rules and OPA/Rego policies.
7. Configure the Step Functions workflow.
8. Configure Terraform remote state and backend locking.
9. Integrate the React dashboard.
10. Configure CloudWatch logging and monitoring.
11. Execute the planned security and concurrency tests.

Exact repository-specific installation commands, environment variables and deployment scripts must be verified against the final source code.

> [!CAUTION]
> Use an authorized development sandbox. Never commit AWS credentials, authentication tokens, private Terraform state or sensitive audit records to GitHub.

---

<!-- ==================== TESTING ==================== -->

## 🧪 Testing and Validation

The evaluation design compares an uncoordinated parallel-deployment baseline against the proposed controlled concurrent workflow.

```mermaid
flowchart TD

    A["Infrastructure Change Requests"]

    A --> B["Uncoordinated Parallel Deployment"]
    A --> C["SICM Controlled Workflow"]

    B --> D["Without Application-Level Lock"]
    C --> E["Security and Policy Gates"]
    E --> F["Distributed State Lock"]
    F --> G["Plan and Approval"]
    G --> H["Controlled Execution"]

    D --> I["Evaluation Metrics"]
    H --> I

    I --> J["Comparative Analysis"]

    classDef input fill:#1E40AF,stroke:#60A5FA,color:#FFFFFF
    classDef baseline fill:#991B1B,stroke:#F87171,color:#FFFFFF
    classDef controlled fill:#0F766E,stroke:#2DD4BF,color:#FFFFFF
    classDef evaluation fill:#6D28D9,stroke:#C4B5FD,color:#FFFFFF

    class A input
    class B,D baseline
    class C,E,F,G,H controlled
    class I,J evaluation
```

### Planned Test Scenarios

| Test ID | Scenario | Expected Behavior |
| :---: | :--- | :--- |
| TC-01 | Unauthorized access | Request rejected |
| TC-02 | Insecure Terraform configuration | Security gate blocks deployment |
| TC-03 | Organizational policy violation | OPA denies the request |
| TC-04 | Concurrent infrastructure requests | One acquires the lock; the other waits |
| TC-05 | Valid controlled deployment | Plan, approval, apply and release complete |
| TC-06 | Uncoordinated no-locking baseline | Observe and record conflicts for comparison |

### Evaluation Metrics

| Metric | Measurement Status |
| :--- | :--- |
| State conflicts and race conditions | To be measured |
| Deployment failure rate | To be measured |
| Checkov scan duration | To be measured |
| OPA policy evaluation duration | To be measured |
| Lock waiting time | To be measured |
| Total workflow completion time | To be measured |
| Final infrastructure state consistency | To be measured |
| Audit completeness | To be evaluated |

> [!IMPORTANT]
> The project report documents the evaluation methodology and expected outcomes. Experimental measurements have not yet been supplied, and no numerical performance improvements are claimed.

---

<!-- ==================== PROJECT STATUS ==================== -->

## 📍 Project Development Status

| Milestone | Status |
| :--- | :--- |
| Problem identification and literature review | ![Documented](https://img.shields.io/badge/Documented-059669?style=flat-square) |
| Requirements specification | ![Documented](https://img.shields.io/badge/Documented-059669?style=flat-square) |
| System architecture | ![Designed](https://img.shields.io/badge/Designed-0D9488?style=flat-square) |
| Concurrent workflow design | ![Designed](https://img.shields.io/badge/Designed-0D9488?style=flat-square) |
| DynamoDB locking mechanism | ![Designed](https://img.shields.io/badge/Designed-2563EB?style=flat-square) |
| Security and policy modules | ![Documented](https://img.shields.io/badge/Design%20Documented-7C3AED?style=flat-square) |
| Dashboard interfaces | ![Screenshots](https://img.shields.io/badge/Screenshots%20Available-0891B2?style=flat-square) |
| Experimental evaluation | ![Pending](https://img.shields.io/badge/Measurements%20Pending-F59E0B?style=flat-square) |
| Production deployment | ![Not Verified](https://img.shields.io/badge/Not%20Verified-64748B?style=flat-square) |

---

<!-- ==================== BENEFITS ==================== -->

## 💡 Expected Benefits

<table>
<tr>
<td width="50%">

### 🔒 Improved Infrastructure Consistency

Coordinates competing requests through exclusive application-level lock ownership.

</td>
<td width="50%">

### 🛡️ Stronger Security Governance

Integrates security and organizational policy checks before deployment.

</td>
</tr>
<tr>
<td>

### 📋 Improved Accountability

Associates workflow events with change identifiers and authenticated requesters.

</td>
<td>

### ⚙️ Controlled Automation

Combines infrastructure automation with explicit human approval.

</td>
</tr>
<tr>
<td>

### 🔍 Enhanced Observability

Makes workflow waiting, failure and recovery conditions visible.

</td>
<td>

### ☁️ Modular Cloud Architecture

Uses managed AWS services and independently testable components.

</td>
</tr>
</table>

These are intended architectural benefits and remain subject to experimental validation.

---

<!-- ==================== SUSTAINABILITY ==================== -->

## 🌱 Sustainability and Social Relevance

The project has intended relevance to the United Nations Sustainable Development Goals.

| SDG | Relevance |
| :--- | :--- |
| SDG 9 — Industry, Innovation and Infrastructure | Reliable and secure digital infrastructure management |
| SDG 16 — Peace, Justice and Strong Institutions | Accountable and auditable infrastructure change processes |

The project does not claim measured sustainability or institutional impact.

---

<!-- ==================== FUTURE SCOPE ==================== -->

## 🔮 Future Enhancements

- Automated stale-lock detection and recovery.
- Continuous infrastructure drift detection.
- Advanced dashboard integration.
- Expanded security and concurrency experiments.
- Production-grade multi-account AWS architecture.
- Enhanced monitoring and alerting.
- Improved disaster recovery mechanisms.
- Expanded infrastructure policy coverage.
- Advanced operational performance evaluation.

---

<!-- ==================== DOCUMENTATION ==================== -->

## 📚 Technical References

| Resource | Documentation |
| :--- | :--- |
| Terraform | [Official Documentation](https://developer.hashicorp.com/terraform/docs) |
| Terraform State Locking | [State Locking](https://developer.hashicorp.com/terraform/language/state/locking) |
| AWS Step Functions | [Workflow Documentation](https://docs.aws.amazon.com/step-functions/) |
| Amazon DynamoDB | [Developer Guide](https://docs.aws.amazon.com/dynamodb/) |
| Amazon Cognito | [Authentication Documentation](https://docs.aws.amazon.com/cognito/) |
| AWS IAM | [Access Management](https://docs.aws.amazon.com/iam/) |
| AWS Lambda | [Developer Guide](https://docs.aws.amazon.com/lambda/) |
| Amazon CloudWatch | [Monitoring Documentation](https://docs.aws.amazon.com/cloudwatch/) |
| Checkov | [Security Scanning Documentation](https://www.checkov.io/) |
| Open Policy Agent | [Policy Documentation](https://www.openpolicyagent.org/docs/) |
| React | [Frontend Documentation](https://react.dev/) |

---

<!-- ==================== ACADEMIC DETAILS ==================== -->

## 🎓 Academic Project

<div align="center">

### KONERU LAKSHMAIAH EDUCATION FOUNDATION

**Deemed to be University**

**Department of Computer Science and Engineering**

Bachelor of Technology — Cloud Infrastructure Engineering

<img src="https://img.shields.io/badge/INSTITUTION-KL%20UNIVERSITY-991B1B?style=for-the-badge"/>
<img src="https://img.shields.io/badge/CLUSTER-Software%20Systems%20Engineering-2563EB?style=for-the-badge"/>
<img src="https://img.shields.io/badge/TEAM-C2C--91-0F766E?style=for-the-badge"/>

**Academic Year: 2026–2027**

</div>

---

<!-- ==================== TEAM ==================== -->

## 👨‍💻 Project Team

<div align="center">

<table>
<tr>
<td align="center" width="33%">

<img src="https://img.shields.io/badge/TEAM-MEMBER%2001-2563EB?style=for-the-badge"/>

### Pasupuleti Vamshi Karthik

Computer Science and Engineering

</td>
<td align="center" width="33%">

<img src="https://img.shields.io/badge/TEAM-MEMBER%2002-0D9488?style=for-the-badge"/>

### Dasetty Kavya Sri

Computer Science and Engineering

</td>
<td align="center" width="33%">

<img src="https://img.shields.io/badge/TEAM-MEMBER%2003-7C3AED?style=for-the-badge"/>

### Penti Sonika

Computer Science and Engineering

</td>
</tr>
</table>

### Faculty Guide

**Dr. Adapa Gopi**

Department of Computer Science and Engineering

KL University

</div>

The team jointly contributed to problem identification, research, system architecture, workflow design, evaluation planning and technical documentation.

---

<!-- ==================== ACKNOWLEDGEMENTS ==================== -->

## 🙏 Acknowledgements

We express our sincere gratitude to our faculty guide, **Dr. Adapa Gopi**, for his guidance and academic support throughout the development of this project.

We also thank the Department of Computer Science and Engineering and Koneru Lakshmaiah Education Foundation for providing the academic environment and resources required for this capstone project.

---

<!-- ==================== DISCLAIMER ==================== -->

## ⚠️ Disclaimer

SICM is an academic and research-oriented infrastructure change-management framework designed for evaluation within an authorized AWS development environment.

The framework does not claim universal protection against infrastructure failures, automatic rollback of every partial deployment, complete vulnerability detection or verified production readiness.

Cloud operations may incur AWS charges. Infrastructure changes must be reviewed and authorized before execution.

---

<!-- ==================== FOOTER ==================== -->

<div align="center">

<img src="https://img.shields.io/badge/SECURITY-FIRST-0F766E?style=for-the-badge"/>
<img src="https://img.shields.io/badge/INFRASTRUCTURE-CONTROLLED-F59E0B?style=for-the-badge"/>
<img src="https://img.shields.io/badge/AUTOMATION-RESPONSIBLE-2563EB?style=for-the-badge"/>

### 🔐 Secure Changes. Consistent State. Trusted Infrastructure.

**SICM — Secure Infrastructure Change Management**

*Engineering a safer approach to concurrent cloud infrastructure operations.*

<br/>

**Designed with Security · Reliability · Accountability**

<br/>

<img width="100%" src="https://capsule-render.vercel.app/api?type=waving&color=0:090F1C,35:1E3A8A,70:0F766E,100:F59E0B&height=130&section=footer"/>

</div>
