variable "perfil" {
  description = "Perfil de AWS CLI. null usa las credenciales del entorno (AWS_PROFILE)."
  type        = string
  default     = null
}

variable "nombre" {
  description = "Prefijo de los recursos."
  type        = string
  default     = "foor-dev-web"
}

variable "dominio" {
  description = "Dominio publico del sitio (tambien responde en www). null publica solo con el dominio de CloudFront, sin certificado propio."
  type        = string
  default     = "foor.dev"
}

variable "repositorio_oidc" {
  description = "Repositorio como lo escribe GitHub en el campo sub del token OIDC. dueno/repo, sin comodines."
  type        = string
  default     = "netfoor/foor.dev"

  validation {
    condition     = can(regex("^[^*?/:]+/[^*?/:]+$", var.repositorio_oidc))
    error_message = "repositorio_oidc va como dueno/repo o dueno@id/repo@id, sin comodines."
  }
}

variable "crear_proveedor_oidc" {
  description = "true crea el proveedor OIDC de GitHub en la cuenta. Solo puede haber uno por cuenta: si ya existe, va en false."
  type        = bool
  default     = false
}
