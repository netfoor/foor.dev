# Publicar

GitHub Actions construye y prueba cada PR. En `main` publica solo si la variable del repositorio `PUBLICAR_WEB` vale `true`. Entra a AWS con credenciales temporales (OIDC); no hay llaves guardadas.

## Primera vez

1. Apagar la construcción automática de la rama `main` en Amplify, antes de unir el PR. Si no, Amplify intentará construir este sitio con la configuración anterior.
2. Agregar `foor-dev` a `var.proyectos` en `infra-bootstrap` y aplicar. Confirmar que el nombre del bucket coincide con `infra/backend.hcl`.
3. Primera aplicación sin dominio, para revisar en la dirección de CloudFront:

   ```sh
   cd infra
   export AWS_PROFILE=fortino-ubuntu
   terraform init -backend-config=backend.hcl
   terraform apply -var-file=sin-dominio.tfvars
   ```

   La función de CloudFront redirige la raíz a `foor.dev`; en esta etapa se entra directo a `/es/`, `/en/` o `/ja/`.
4. Guardar en GitHub las variables de `terraform output variables_github`, subir los videos y poner `PUBLICAR_WEB` en `true`.

## Cambio de dominio

Un dominio no puede estar en dos distribuciones de CloudFront a la vez, así que hay un corte breve.

1. Pedir y validar el certificado antes del corte: `terraform apply -target=aws_acm_certificate.dominio`, y crear en Cloudflare los CNAME de `terraform output dns_validacion`, sin proxy.
2. Quitar `foor.dev` y `www.foor.dev` de la aplicación de Amplify. La aplicación queda encendida en su dirección `amplifyapp.com`.
3. `terraform apply`.
4. En Cloudflare, apuntar `foor.dev` y `www` a `terraform output dns_sitio`, sin proxy (nube gris).

Para volver atrás: quitar los alias con `terraform apply -var-file=sin-dominio.tfvars`, agregar otra vez el dominio en Amplify y restaurar los registros anteriores.

## Dependencias

`npm audit` reporta avisos en `domutils`, `css-select` y `css-what`, que llegan por `svgo` dentro de Astro. Solo se usan al construir y con archivos de este repositorio, así que no llegan a quien visita el sitio. No se corrigen con `npm audit fix --force`, porque bajaría Astro a la versión 5.
