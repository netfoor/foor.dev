/**
 * Prepara fotos y videos para el sitio, sin ubicación ni datos de la cámara. Nunca toca el original.
 *
 *   npm run medios -- foto   <origen> <carpeta/nombre> [--recorte ANCHOxALTO+X+Y]
 *   npm run medios -- cuadro <video> <segundo> <carpeta/nombre>
 *   npm run medios -- video  <origen> <id> [--desde s] [--hasta s]
 *   npm run medios -- subir  [--si]      sube a S3 los videos de la lista (sin --si solo muestra qué haría)
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { parseArgs } from 'node:util';
import sharp from 'sharp';
import { RAIZ } from './fichas.ts';

const LADO_MAXIMO = 2000;
const LISTA = join(RAIZ, 'src/contenido/videos.json');
const VIDEOS = join(RAIZ, 'public/videos');
type Lista = Record<string, { sha256: string; bytes: number; segundos: number; ancho: number; alto: number }>;

const { positionals: [orden, ...datos], values: op } = parseArgs({
  allowPositionals: true,
  options: { recorte: { type: 'string' }, desde: { type: 'string' }, hasta: { type: 'string' }, si: { type: 'boolean', default: false } },
});

const correr = (programa: string, args: string[]) => execFileSync(programa, args, { maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'inherit'] });
const falla = (m: string): never => { console.error(m); process.exit(1); };
const lista = (): Lista => (existsSync(LISTA) ? JSON.parse(readFileSync(LISTA, 'utf8')) : {});
const huella = (r: string) => createHash('sha256').update(readFileSync(r)).digest('hex');
const mb = (b: number) => `${(b / 1e6).toFixed(1)} MB`;

async function guardarFoto(entrada: string | Buffer, nombre: string) {
  if (!/^[a-z0-9-]+\/[a-z0-9-]+$/.test(nombre)) falla(`Nombre no válido: ${nombre}. Usa carpeta/nombre en minúsculas, con guiones.`);
  const destino = join(RAIZ, 'src/medios', `${nombre}.webp`);
  mkdirSync(dirname(destino), { recursive: true });
  let img = sharp(await sharp(entrada).autoOrient().toBuffer());
  if (op.recorte) {
    const m = op.recorte.match(/^(\d+)x(\d+)\+(\d+)\+(\d+)$/) ?? falla('--recorte va como ANCHOxALTO+X+Y');
    const [width, height, left, top] = m.slice(1).map(Number) as [number, number, number, number];
    img = img.extract({ width, height, left, top });
  }
  // sharp no copia EXIF, GPS ni XMP si no se le pide.
  const r = await img.resize(LADO_MAXIMO, LADO_MAXIMO, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 82 }).toFile(destino);
  console.log(`src/medios/${nombre}.webp  ${r.width}x${r.height}  ${mb(r.size)}`);
}

function guardarVideo(origen: string, id: string) {
  if (!/^[a-z0-9-]+$/.test(id)) falla(`Id no válido: ${id}`);
  mkdirSync(VIDEOS, { recursive: true });
  const destino = join(VIDEOS, `${id}.mp4`);
  const tramo = [...(op.desde ? ['-ss', op.desde] : []), ...(op.hasta ? ['-to', op.hasta] : [])];
  correr('ffmpeg', ['-v', 'error', '-y', ...tramo, '-i', origen, '-map', '0:v:0', '-map', '0:a:0?', '-map_metadata', '-1', '-map_chapters', '-1',
    '-vf', "scale='min(1280,iw)':'min(1280,ih)':force_original_aspect_ratio=decrease:force_divisible_by=2,format=yuv420p",
    '-c:v', 'libx264', '-crf', '25', '-preset', 'medium', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', destino]);
  const { streams: [s], format } = JSON.parse(correr('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height:format=duration', '-of', 'json', destino]).toString());
  const nueva = { ...lista(), [id]: { sha256: huella(destino), bytes: statSync(destino).size, segundos: Math.round(+format.duration), ancho: s.width, alto: s.height } };
  writeFileSync(LISTA, `${JSON.stringify(Object.fromEntries(Object.entries(nueva).sort()), null, 2)}\n`);
  console.log(`public/videos/${id}.mp4  ${s.width}x${s.height}  ${mb(nueva[id]!.bytes)}`);
}

function subir() {
  const bucket = process.env.WEB_BUCKET ?? falla('Falta WEB_BUCKET (sale de `terraform output`).');
  for (const [id, v] of Object.entries(lista())) {
    const r = join(VIDEOS, `${id}.mp4`);
    if (!existsSync(r)) { console.log(`${id}: sin copia local, no se toca`); continue; }
    if (huella(r) !== v.sha256) falla(`${id}: el archivo no coincide con src/contenido/videos.json`);
    correr('aws', ['s3', 'cp', r, `s3://${bucket}/videos/${id}.mp4`, '--only-show-errors', '--content-type', 'video/mp4', '--cache-control', 'public, max-age=86400', ...(op.si ? [] : ['--dryrun'])]);
    console.log(`${id}: ${op.si ? 'subido' : 'se subiría'} (${mb(v.bytes)})`);
  }
}

const [a, b, c] = datos;
if (orden === 'foto' && a && b) await guardarFoto(a, b);
else if (orden === 'cuadro' && a && b && c) await guardarFoto(correr('ffmpeg', ['-v', 'error', '-ss', b, '-i', a, '-frames:v', '1', '-c:v', 'png', '-f', 'image2pipe', '-']), c);
else if (orden === 'video' && a && b) guardarVideo(a, b);
else if (orden === 'subir') subir();
else falla('Uso: npm run medios -- foto|cuadro|video|subir … (ver scripts/medios.ts)');
