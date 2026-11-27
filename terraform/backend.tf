terraform {
  backend "s3" {
    bucket       = "sicm-terraform-state-REPLACE_SUFFIX"
    key          = "development/terraform.tfstate"
    region       = "ap-south-1"
    encrypt      = true
    use_lockfile = true
  }
}
