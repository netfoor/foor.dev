#!/usr/bin/env bash
# Sube dist al bucket y renueva la caché. Lo corre GitHub Actions; con SIMULAR=1 solo muestra qué haría.
# Los videos no pasan por aquí: se suben con `npm run medios -- subir --si`.
#   WEB_BUCKET=… WEB_DISTRIBUCION=… scripts/publicar.sh
set -euo pipefail
: "${WEB_BUCKET:?falta WEB_BUCKET}" "${WEB_DISTRIBUCION:?falta WEB_DISTRIBUCION}"
raiz="$(cd "$(dirname "$0")/.." && pwd)"
dist="$raiz/dist"
test -s "$dist/es/index.html"
destino="s3://$WEB_BUCKET"
opciones=(--only-show-errors)
[[ "${SIMULAR:-}" == 1 ]] && opciones=(--dryrun)

# Un video citado que no está arriba dejaría un reproductor roto: se revisa antes de tocar nada.
for id in $(node -p "Object.keys(require('$raiz/src/contenido/videos.json')).join(' ')"); do
  aws s3 ls "$destino/videos/$id.mp4" >/dev/null || { echo "Falta en S3 el video $id" >&2; exit 1; }
done

# Las páginas van al final: cuando se ve la nueva, sus archivos ya están arriba.
aws s3 cp "$dist/activos" "$destino/activos" --recursive "${opciones[@]}" --cache-control "public, max-age=31536000, immutable"
for tipo in "svg image/svg+xml" "txt text/plain; charset=utf-8" "xml application/xml"; do
  aws s3 cp "$dist" "$destino" --recursive "${opciones[@]}" --exclude "*" --include "*.${tipo%% *}" --exclude "activos/*" \
    --content-type "${tipo#* }" --cache-control "public, max-age=86400"
done
aws s3 cp "$dist" "$destino" --recursive "${opciones[@]}" --exclude "*" --include "*.html" --content-type "text/html; charset=utf-8" --cache-control "no-cache"
# Quita lo que ya no existe, sin tocar los videos. --size-only evita volver a subir lo recién copiado.
aws s3 sync "$dist" "$destino" --delete --size-only --exclude "videos/*" "${opciones[@]}"
[[ "${SIMULAR:-}" == 1 ]] || aws cloudfront create-invalidation --distribution-id "$WEB_DISTRIBUCION" --paths "/*" --query Invalidation.Status --output text
