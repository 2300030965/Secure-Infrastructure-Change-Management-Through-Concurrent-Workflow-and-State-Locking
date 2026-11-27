<div align="center">

# 🛡️ SECURE INFRASTRUCTURE CHANGE MANAGEMENT

### Concurrent Workflow & State Locking for Terraform on AWS

<p>
  <img src="https://img.shields.io/badge/AWS-Cloud%20Infrastructure-FF9900?style=for-the-badge&logo=amazonaws&logoColor=white" />
  <img src="https://img.shields.io/badge/Terraform-Infrastructure%20as%20Code-844FBA?style=for-the-badge&logo=terraform&logoColor=white" />
  <img src="https://img.shields.io/badge/React-Dashboard-61DAFB?style=for-the-badge&logo=react&logoColor=black" />
  <img src="https://img.shields.io/badge/Python-Lambda-3776AB?style=for-the-badge&logo=python&logoColor=white" />
</p>

<p>
  <img src="https://img.shields.io/badge/Cognito-Authentication-DD344C?style=flat-square&logo=amazonaws" />
  <img src="https://img.shields.io/badge/IAM%20%2F%20RBAC-Authorization-232F3E?style=flat-square&logo=amazonaws" />
  <img src="https://img.shields.io/badge/Step%20Functions-Orchestration-FF9900?style=flat-square&logo=amazonaws" />
  <img src="https://img.shields.io/badge/DynamoDB-State%20Locking-4053D6?style=flat-square&logo=amazondynamodb" />
  <img src="https://img.shields.io/badge/Checkov-IaC%20Security-00A98F?style=flat-square" />
  <img src="https://img.shields.io/badge/OPA%20%2F%20Rego-Policy%20as%20Code-7B61FF?style=flat-square" />
  <img src="https://img.shields.io/badge/CloudWatch-Audit%20%26%20Monitoring-FF4F8B?style=flat-square&logo=amazonaws" />
</p>

### 🔐 Secure &nbsp; • &nbsp; 🔄 Concurrent &nbsp; • &nbsp; 🧩 Governed &nbsp; • &nbsp; 📊 Auditable

**A secure AWS-based infrastructure change-management framework that connects identity, validation, security scanning, policy enforcement, state locking, approval, Terraform execution and audit into one controlled lifecycle.**

</div>

---

## 📌 Project Identity

| Field | Details |
|---|---|
| **Project Title** | Secure Infrastructure Change Management Through Concurrent Workflow and State Locking |
| **Institution** | Koneru Lakshmaiah Education Foundation (Deemed to be University) |
| **Department** | Department of Computer Science and Engineering |
| **Degree** | Bachelor of Technology – Computer Science and Engineering |
| **Academic Year** | 2026–2027 |
| **Course** | 23IE4053A |
| **Portal Use-Case ID** | CLOUD-238 |
| **Team No.** | C2C-91 |
| **Approved Cluster** | Cluster A – Software Systems Engineering |
| **Faculty Guide** | Dr. Adapa Gopi |
| **Submission** | November 2026 |

### 👥 Team

| Member | University ID |
|---|---:|
| **Pasupuleti Vamshi Karthik** | 2300030965 |
| **Dasetty Kavya Sri** | 2300030159 |
| **Penti Sonika** | 2300030527 |

> The report records the three members as joint contributors to the problem definition, architecture, workflow design, evaluation planning and documentation.

---

# 🌟 Project at a Glance

Modern organizations increasingly manage cloud infrastructure through **Infrastructure as Code (IaC)**. Multiple actors can, however, attempt to change the same environment at the same time.

Uncoordinated concurrent Terraform operations can introduce:

- ⚠️ State conflicts
- ⚠️ Race conditions
- ⚠️ Outdated plans
- ⚠️ Unauthorized infrastructure changes
- ⚠️ Insecure IaC configurations
- ⚠️ Policy violations
- ⚠️ Missing approval controls
- ⚠️ Weak auditability

This project proposes a governed lifecycle around Terraform so that infrastructure changes are processed through security and concurrency controls before deployment.

### Core mechanism

```text
Cognito Authentication
        ↓
IAM / RBAC Authorization
        ↓
API Gateway + Lambda Validation
        ↓
Checkov Security Scan
        ↓
OPA / Rego Policy Evaluation
        ↓
DynamoDB Conditional-Write Lock
        ↓
Terraform Plan
        ↓
Approval Gate
        ↓
Terraform Apply
        ↓
Lock Release
        ↓
CloudWatch Audit
