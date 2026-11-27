variable "aws_region" {
  description = "AWS region for SICM project resources"
  type        = string
  default     = "ap-south-1"
}

variable "unique_suffix" {
  description = "Unique suffix for globally unique resource names (e.g., x7k2)"
  type        = string
  default     = "sicm2025"
}

variable "environment" {
  description = "Deployment environment"
  type        = string
  default     = "development"
}

variable "project_name" {
  description = "Project name tag"
  type        = string
  default     = "SICM"
}
