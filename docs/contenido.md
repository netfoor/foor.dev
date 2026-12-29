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

### Japonés

1. Traducir desde el español con estas reglas: estilo です・ます, frases cortas, sin 私は cuando se entiende, nombres propios en su forma oficial y cifras iguales al original.
2. Regresarlo al español con otro motor: `AWS_PROFILE=… node scripts/revisar-ja.ts <ficha> > /tmp/revision.md`. Usa Amazon Translate y se paga por carácter. Sirve para encontrar cambios de sentido, no para juzgar si suena natural.
3. Corregir lo que cambió de sentido y sellar.
4. Antes de usar el sitio en una postulación, pedir una revisión a una persona nativa.

| Español | Japonés |
| --- | --- |
| Alerta temprana | 早期警戒 |
| Universidad Tecnológica de Puebla | プエブラ工科大学 |
| Técnico Superior Universitario | 高等技術課程 |
| Estadía profesional | 企業実習 |
| Sierra Norte de Puebla | プエブラ州北部山地 |
| Premio Estatal de la Juventud | プエブラ州青年賞 |

## Videos

- YouTube: `tipo: youtube` con el id. El reproductor se carga hasta que alguien lo pide.
- Propios: `npm run medios -- video <origen> <id> [--desde s] [--hasta s]`. El archivo queda en `public/videos/`, fuera de git, y su ficha en `src/contenido/videos.json`. Se sube a S3 con `WEB_BUCKET=… npm run medios -- subir --si`; sin `--si` solo muestra qué haría.

## Escudos y credenciales

En `src/contenido/trayectoria.yaml`, `escudo` lleva el logo de la institución, en gris y sin fondo como los de las herramientas, o la insignia del curso; sin él sale un ícono. Las entradas `tipo: curso` forman las credenciales de la portada y de Sobre mí, y `url` apunta a su comprobante público en Credly. Los logos y las insignias son de sus titulares y solo identifican a la institución o al curso.

## Galería

`src/contenido/galeria.yaml` ordena las fotos por grupo; cada una lleva su pie en los tres idiomas. Se preparan con `npm run medios -- foto <origen> galeria/<nombre>`.

## Reglas

- Las herramientas y los datos destacados de la portada están en `src/contenido/perfil.yaml` (`habilidades` y `claves`). Una herramienta nueva muestra su logo si está en la lista de `src/componentes/Logo.astro`; si no, solo su nombre.
- Sin emojis: íconos de Lucide. Uno nuevo se agrega a la lista de `src/componentes/Icono.astro`.
- Cada cifra debe tener respaldo.
- Nada de teléfono, domicilio ni documentos de identidad.
