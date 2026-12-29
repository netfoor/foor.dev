# Plan con un proveedor simulado: no pide sesion de AWS ni crea nada.
#   terraform init -backend=false && terraform test

mock_provider "aws" {
  mock_data "aws_iam_policy_document" {
    defaults = { json = "{}" }
  }
  mock_resource "aws_cloudfront_function" {
    defaults = { arn = "arn:aws:cloudfront::000000000000:function/foor-dev-web-rutas" }
  }
  mock_data "aws_caller_identity" {
    defaults = { account_id = "000000000000" }
  }
  mock_resource "aws_iam_openid_connect_provider" {
    defaults = { arn = "arn:aws:iam::000000000000:oidc-provider/token.actions.githubusercontent.com" }
  }
  mock_data "aws_iam_openid_connect_provider" {
    defaults = { arn = "arn:aws:iam::000000000000:oidc-provider/token.actions.githubusercontent.com" }
  }
  mock_resource "aws_acm_certificate" {
    defaults = { arn = "arn:aws:acm:us-east-1:000000000000:certificate/00000000-0000-0000-0000-000000000000" }
  }
  mock_resource "aws_acm_certificate_validation" {
    defaults = { certificate_arn = "arn:aws:acm:us-east-1:000000000000:certificate/00000000-0000-0000-0000-000000000000" }
  }
}

run "con_dominio" {
  command = plan

  assert {
    condition     = aws_cloudfront_distribution.sitio.aliases == toset(["foor.dev", "www.foor.dev"])
    error_message = "La distribucion debe responder al dominio."
  }
  assert {
    condition     = strcontains(aws_cloudfront_response_headers_policy.seguridad.security_headers_config[0].content_security_policy[0].content_security_policy, "default-src 'none'") && aws_cloudfront_response_headers_policy.seguridad.security_headers_config[0].strict_transport_security[0].access_control_max_age_sec == 31536000
    error_message = "Las cabeceras deben salir de seguridad.json."
  }
  assert {
    condition     = alltrue([aws_s3_bucket_public_access_block.sitio.block_public_acls, aws_s3_bucket_public_access_block.sitio.block_public_policy, aws_s3_bucket_public_access_block.sitio.ignore_public_acls, aws_s3_bucket_public_access_block.sitio.restrict_public_buckets])
    error_message = "El bucket debe ser privado."
  }
  assert {
    condition     = one(aws_cloudfront_distribution.sitio.default_cache_behavior[0].function_association).event_type == "viewer-request"
    error_message = "La funcion de rutas debe correr en cada visita."
  }
  assert {
    condition     = one([for c in data.aws_iam_policy_document.confianza.statement[0].condition : one(c.values) if endswith(c.variable, ":sub")]) == "repo:netfoor/foor.dev:ref:refs/heads/main"
    error_message = "Solo main de este repositorio puede publicar."
  }
  assert {
    condition     = toset(flatten([for s in data.aws_iam_policy_document.publicar.statement : s.actions])) == toset(["s3:ListBucket", "s3:PutObject", "s3:DeleteObject", "cloudfront:CreateInvalidation"])
    error_message = "El rol tiene mas o menos permisos de los necesarios."
  }
}

run "sin_dominio" {
  command = plan
  variables {
    dominio = null
  }

  assert {
    condition     = length(aws_acm_certificate.dominio) == 0 && aws_cloudfront_distribution.sitio.viewer_certificate[0].cloudfront_default_certificate
    error_message = "Sin dominio no se pide certificado."
  }
}

run "sin_comodines_en_el_repositorio" {
  command = plan
  variables { repositorio_oidc = "netfoor/*" }
  expect_failures = [var.repositorio_oidc]
}
