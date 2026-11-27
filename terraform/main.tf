##############################################################
# SICM Demo Target Resource — Development S3 Bucket
##############################################################

resource "aws_s3_bucket" "sicm_demo" {
  bucket = "sicm-demo-target-${var.unique_suffix}"

  tags = {
    Name        = "SICM-Demo"
    Environment = var.environment
    Project     = var.project_name
    ManagedBy   = "Terraform"
    Owner       = "ProjectTeam"
  }
}

resource "aws_s3_bucket_public_access_block" "sicm_demo" {
  bucket                  = aws_s3_bucket.sicm_demo.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_server_side_encryption_configuration" "sicm_demo" {
  bucket = aws_s3_bucket.sicm_demo.id
  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

resource "aws_s3_bucket_versioning" "sicm_demo" {
  bucket = aws_s3_bucket.sicm_demo.id
  versioning_configuration {
    status = "Enabled"
  }
}
