output "dns_validacion" {
  description = "CNAME que valida el certificado. Se crea a mano en Cloudflare, sin proxy (nube gris)."
  value = var.dominio == null ? [] : [
    for o in aws_acm_certificate.dominio[0].domain_validation_options : { nombre = o.resource_record_name, tipo = o.resource_record_type, valor = o.resource_record_value }
  ]
}

output "dns_sitio" {
  description = "CNAME del dominio y de www. Se crean a mano en Cloudflare, sin proxy (nube gris)."
  value       = var.dominio == null ? null : [for d in [var.dominio, "www.${var.dominio}"] : { nombre = d, tipo = "CNAME", valor = aws_cloudfront_distribution.sitio.domain_name }]
}

# Variables del repositorio en GitHub (Settings, Secrets and variables, Actions, Variables).
output "variables_github" {
  description = "Variables que lee .github/workflows/sitio.yml. No son secretos."
  value = {
    WEB_ROL_ARN      = aws_iam_role.publicar.arn
    WEB_BUCKET       = aws_s3_bucket.sitio.bucket
    WEB_DISTRIBUCION = aws_cloudfront_distribution.sitio.id
  }
}
