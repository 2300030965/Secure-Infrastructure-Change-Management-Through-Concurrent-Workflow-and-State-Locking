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
