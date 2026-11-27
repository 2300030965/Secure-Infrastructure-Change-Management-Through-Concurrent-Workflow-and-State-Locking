output "sicm_demo_bucket_id" {
  description = "ID of the SICM demo target S3 bucket managed by Terraform"
  value       = aws_s3_bucket.sicm_demo.id
}

output "sicm_demo_bucket_arn" {
  description = "ARN of the SICM demo target S3 bucket"
  value       = aws_s3_bucket.sicm_demo.arn
}
