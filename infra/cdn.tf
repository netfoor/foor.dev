# Las cabeceras de seguridad se escriben una sola vez, en seguridad.json: la vista previa local usa
# el mismo archivo, asi lo que se prueba es lo que se publica.
locals {
  cabeceras = jsondecode(file("${path.module}/../seguridad.json"))
}

data "aws_cloudfront_cache_policy" "optimizada" {
  name = "Managed-CachingOptimized"
}

resource "aws_cloudfront_origin_access_control" "sitio" {
  name                              = var.nombre
  description                       = "Lectura del bucket del sitio"
  origin_access_control_origin_type = "s3"
  signing_behavior                  = "always"
  signing_protocol                  = "sigv4"
}

resource "aws_cloudfront_response_headers_policy" "seguridad" {
  name    = "${var.nombre}-seguridad"
  comment = "Cabeceras de seguridad.json"

  security_headers_config {
    content_security_policy {
      content_security_policy = local.cabeceras["Content-Security-Policy"]
      override                = true
    }
    strict_transport_security {
      access_control_max_age_sec = tonumber(regex("max-age=([0-9]+)", local.cabeceras["Strict-Transport-Security"])[0])
      include_subdomains         = false # hay otros sitios en subdominios
      preload                    = false
      override                   = true
    }
    content_type_options {
      override = true
    }
    frame_options {
      frame_option = local.cabeceras["X-Frame-Options"]
      override     = true
    }
    referrer_policy {
      referrer_policy = local.cabeceras["Referrer-Policy"]
      override        = true
    }
  }

  custom_headers_config {
    items {
      header   = "Permissions-Policy"
      value    = local.cabeceras["Permissions-Policy"]
      override = true
    }
  }
}

resource "aws_cloudfront_function" "rutas" {
  name    = "${var.nombre}-rutas"
  comment = "Idioma de entrada, www, rutas del sitio anterior e index.html"
  runtime = "cloudfront-js-2.0"
  publish = true
  code    = file("${path.module}/funcion.js")
}

resource "aws_cloudfront_distribution" "sitio" {
  enabled             = true
  comment             = "foor.dev - sitio personal"
  default_root_object = "index.html"
  price_class         = "PriceClass_100"
  http_version        = "http2and3"
  is_ipv6_enabled     = true
  aliases             = var.dominio == null ? [] : [var.dominio, "www.${var.dominio}"]

  origin {
    origin_id                = "sitio"
    domain_name              = aws_s3_bucket.sitio.bucket_regional_domain_name
    origin_access_control_id = aws_cloudfront_origin_access_control.sitio.id
  }

  default_cache_behavior {
    target_origin_id           = "sitio"
    viewer_protocol_policy     = "redirect-to-https"
    allowed_methods            = ["GET", "HEAD"]
    cached_methods             = ["GET", "HEAD"]
    compress                   = true
    cache_policy_id            = data.aws_cloudfront_cache_policy.optimizada.id
    response_headers_policy_id = aws_cloudfront_response_headers_policy.seguridad.id

    function_association {
      event_type   = "viewer-request"
      function_arn = aws_cloudfront_function.rutas.arn
    }
  }

  # Sin permiso de listar, S3 responde 403 cuando un archivo no existe.
  custom_error_response {
    error_code            = 403
    response_code         = 404
    response_page_path    = "/404.html"
    error_caching_min_ttl = 60
  }

  restrictions {
    geo_restriction {
      restriction_type = "none"
    }
  }

  viewer_certificate {
    cloudfront_default_certificate = var.dominio == null
    acm_certificate_arn            = var.dominio == null ? null : aws_acm_certificate_validation.dominio[0].certificate_arn
    ssl_support_method             = var.dominio == null ? null : "sni-only"
    minimum_protocol_version       = var.dominio == null ? "TLSv1" : "TLSv1.2_2021"
  }
}
