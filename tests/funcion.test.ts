import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { expect, test } from 'vitest';

type Respuesta = { uri?: string; statusCode?: number; headers: Record<string, { value: string }> };
const codigo = readFileSync('infra/funcion.js', 'utf8');
const pedir = (uri: string, { host = 'foor.dev', idioma = '' } = {}) => {
  const headers = { host: { value: host }, ...(idioma && { 'accept-language': { value: idioma } }) };
  return runInNewContext(`${codigo}\nhandler(evento)`, { evento: { request: { uri, headers, querystring: {} } } }) as Respuesta;
};
const destino = (r: Respuesta) => `${r.statusCode} ${r.headers.location?.value.replace('https://foor.dev', '')}`;

test.each([
  ['', '/en/'], ['es-MX,es;q=0.9,en;q=0.8', '/es/'], ['ja', '/ja/'], ['fr-FR,fr;q=0.9,ja;q=0.5,en;q=0.4', '/ja/'], ['de', '/en/'], ['es;q=0,en;q=0.3', '/en/'],
])('la raíz con Accept-Language "%s" va a %s', (idioma, ruta) => expect(destino(pedir('/', { idioma }))).toBe(`302 ${ruta}`));

test.each([
  ['/es/projects', '/es/projects/'], ['/ja', '/ja/'], ['//ejemplo.com', '/ejemplo.com'], ['/es//about/', '/es/about/'],
  ['/es/login', '/es/'], ['/en/admin/projects/new', '/en/'], ['/es/certifications/abc', '/es/about/#curso'], ['/ja/skills/', '/ja/about/#habilidades'],
  ['/en/recognitions', '/en/achievements/'], ['/es/projects/smartwaste-vision-ai-iot-waste-management-system', '/es/projects/smartwaste-vision/'],
])('%s se redirige a %s', (vieja, nueva) => expect(destino(pedir(vieja))).toBe(`301 ${nueva}`));

test('www va al dominio sin www conservando la ruta', () => expect(destino(pedir('/es/about/', { host: 'www.foor.dev' }))).toBe('301 /es/about/'));
test('ruta vieja sin idioma usa el del navegador', () => expect(destino(pedir('/recognitions', { idioma: 'es' }))).toBe('302 /es/achievements/'));
test('las páginas apuntan a su index.html', () => expect(pedir('/es/projects/aguaviso/').uri).toBe('/es/projects/aguaviso/index.html'));
test.each(['/activos/a.css', '/robots.txt', '/videos/x.mp4', '/404.html'])('%s pasa sin cambios', (r) => expect(pedir(r).uri).toBe(r));
