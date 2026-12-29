# Contenido

## Agregar un logro o un proyecto

1. Preparar la foto: `npm run medios -- foto <origen> <carpeta/nombre>`. Quita la ubicación y los datos de la cámara; no toca el original.
2. Crear `src/contenido/logros/<id>.yaml` o `src/contenido/proyectos/<id>.yaml` a partir de una ficha existente. El nombre del archivo es la dirección de la página.
3. Escribir cada texto en `es`, `en` y `ja`. Si falta un idioma, la construcción falla.
4. Sellar: `npm run sellar -- <archivo>`.
5. `npm run build && npm test`.

`destacado: true` lleva la ficha a la portada y `orden` decide su lugar.

## Traducciones

El español es el original. `sello` guarda una huella del texto en español que ya se tradujo. Si el español cambia, `npm test` falla hasta actualizar inglés y japonés y volver a sellar. `npm run sellar` sin argumentos muestra qué falta.

## Videos

- YouTube: `tipo: youtube` con el id. El reproductor se carga hasta que alguien lo pide.
- Propios: `npm run medios -- video <origen> <id> [--desde s] [--hasta s]`. El archivo queda en `public/videos/`, fuera de git, y su ficha en `src/contenido/videos.json`. Se sube a S3 con `WEB_BUCKET=… npm run medios -- subir --si`; sin `--si` solo muestra qué haría.

## Reglas

- Sin emojis: íconos de Lucide. Uno nuevo se agrega a la lista de `src/componentes/Icono.astro`.
- Cada cifra debe tener respaldo.
- Nada de teléfono, domicilio ni documentos de identidad.
