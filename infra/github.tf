# GitHub Actions publica con credenciales temporales (OIDC): no hay llaves guardadas.

locals {
  emisor = "token.actions.githubusercontent.com"
}

resource "aws_iam_openid_connect_provider" "github" {
  count          = var.crear_proveedor_oidc ? 1 : 0
  url            = "https://${local.emisor}"
  client_id_list = ["sts.amazonaws.com"]
}

data "aws_iam_openid_connect_provider" "github" {
  count = var.crear_proveedor_oidc ? 0 : 1
  url   = "https://${local.emisor}"
}

locals {
  proveedor_arn = var.crear_proveedor_oidc ? aws_iam_openid_connect_provider.github[0].arn : data.aws_iam_openid_connect_provider.github[0].arn
}

# Solo la rama main de este repositorio. Un PR trae otro `sub` y no puede asumir el rol.
data "aws_iam_policy_document" "confianza" {
  statement {
    actions = ["sts:AssumeRoleWithWebIdentity"]
    principals {
      type        = "Federated"
      identifiers = [local.proveedor_arn]
    }
    condition {
      test     = "StringEquals"
      variable = "${local.emisor}:aud"
      values   = ["sts.amazonaws.com"]
    }
    condition {
      test     = "StringEquals"
      variable = "${local.emisor}:sub"
      values   = ["repo:${var.repositorio_oidc}:ref:refs/heads/main"]
    }
  }
}

data "aws_iam_policy_document" "publicar" {
  statement {
    sid       = "ListarSitio"
    actions   = ["s3:ListBucket"]
    resources = [aws_s3_bucket.sitio.arn]
  }
  statement {
    sid       = "EscribirSitio"
    actions   = ["s3:PutObject", "s3:DeleteObject"]
    resources = ["${aws_s3_bucket.sitio.arn}/*"]
  }
  statement {
    sid       = "RenovarCache"
    actions   = ["cloudfront:CreateInvalidation"]
    resources = [aws_cloudfront_distribution.sitio.arn]
  }
}

resource "aws_iam_role" "publicar" {
  name                 = "${var.nombre}-publicar"
  description          = "GitHub Actions publica dist desde main"
  assume_role_policy   = data.aws_iam_policy_document.confianza.json
  max_session_duration = 3600
}

resource "aws_iam_role_policy" "publicar" {
  name   = "publicar-sitio"
  role   = aws_iam_role.publicar.id
  policy = data.aws_iam_policy_document.publicar.json
}
