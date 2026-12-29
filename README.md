# foor.dev

Sitio personal de Fortino Romero Mantilla: logros, proyectos y trayectoria, en español, inglés y japonés.

Es un sitio estático hecho con [Astro](https://astro.build). El contenido vive en archivos YAML dentro del repositorio; no hay panel de administración, base de datos ni inicio de sesión.

## Estado

Esta versión reemplaza a la anterior (Next.js con AWS Amplify), que sigue en el historial de git. El dibujo de la portada y del pie cambia con la estación del año; para ver otra, agrega `?estacion=primavera`, `verano`, `otono` o `invierno` a la dirección. La infraestructura de `infra/` está escrita y probada con un proveedor simulado; el cambio de dominio se describe en [docs/publicar.md](docs/publicar.md).

## Uso local

Requiere Node 26 (`.nvmrc`).

```sh
npm ci
npm run dev      # vista de desarrollo
npm run build    # revisa tipos y genera dist/
npm test         # revisa dist/, las traducciones y la función de CloudFront
npm run preview  # sirve dist/
```

## Estructura

| Ruta | Contenido |
| --- | --- |
| `src/contenido/` | Fichas de logros y proyectos, perfil y trayectoria. Cada texto lleva `es`, `en` y `ja` |
| `src/medios/` | Fotos ya preparadas, sin ubicación ni datos de la cámara |
| `src/pages/`, `src/plantillas/`, `src/componentes/` | Páginas |
| `src/estacion/` | El dibujo de la estación: escena, ajolote, hojas y juncos |
| `scripts/` | Preparar fotos y videos, sellar traducciones y publicar |
| `infra/` | Terraform: S3 privado, CloudFront, certificado y rol de GitHub Actions |
| `seguridad.json` | Cabeceras de seguridad, incluida la CSP |

Cómo agregar o cambiar contenido: [docs/contenido.md](docs/contenido.md).

## Licencia

Código bajo [MIT](LICENSE). Íconos de [Lucide](https://lucide.dev) (ISC). Logos de [Simple Icons](https://simpleicons.org) (CC0) y de [Orca](https://github.com/stablyai/orca) (MIT); las marcas son de sus dueños. Tipografía [Inter](https://rsms.me/inter/) (OFL). Las fotos, los videos y los textos personales no están cubiertos por la licencia del código.
