package sicm.security
import rego.v1

default allow := false

allow if {
  input.environment == "development"
  input.region == "ap-south-1"
  input.encryption == true
  input.publicAccess == false
  input.owner != ""
}

deny contains "Unapproved AWS region" if {
  input.region != "ap-south-1"
}

deny contains "Encryption is required" if {
  input.encryption != true
}

deny contains "Public access is prohibited" if {
  input.publicAccess == true
}

deny contains "Owner tag is required" if {
  input.owner == ""
}

deny contains "Invalid environment" if {
  not input.environment == "development"
  not input.environment == "production"
}
