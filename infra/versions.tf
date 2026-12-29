terraform {
  required_version = ">= 1.11"

  # Estado remoto en el bucket que crea infra-bootstrap.
  # El bucket se pasa en `terraform init -backend-config=backend.hcl` y el perfil sale de AWS_PROFILE.
  backend "s3" {
    key          = "foor-dev/web/terraform.tfstate"
    region       = "us-east-1"
    encrypt      = true
    use_lockfile = true
  }

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
}

# Todo vive en us-east-1: CloudFront solo acepta certificados de ACM de esa region.
provider "aws" {
  region  = "us-east-1"
  profile = var.perfil # null: credenciales del entorno (AWS_PROFILE con IAM Identity Center)

  default_tags {
    tags = {
      proyecto    = "foor-dev"
      componente  = "web"
      repositorio = "foor-dev"
      gestion     = "terraform"
    }
  }
}
