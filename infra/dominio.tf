# El DNS de foor.dev esta en Cloudflare y se toca a mano: primero el CNAME que valida el certificado
# y despues los CNAME de foor.dev y www hacia CloudFront (pasos en docs/publicar.md).

resource "aws_acm_certificate" "dominio" {
  count                     = var.dominio == null ? 0 : 1
  domain_name               = var.dominio
  subject_alternative_names = ["www.${var.dominio}"]
  validation_method         = "DNS"

  lifecycle {
    create_before_destroy = true
  }
}

# Espera a que ACM vea el CNAME de validacion.
resource "aws_acm_certificate_validation" "dominio" {
  count           = var.dominio == null ? 0 : 1
  certificate_arn = aws_acm_certificate.dominio[0].arn

  timeouts {
    create = "60m"
  }
}
