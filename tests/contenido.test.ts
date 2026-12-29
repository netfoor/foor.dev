import { readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { expect, test } from 'vitest';
import { parse } from 'yaml';
import { fichas } from '../scripts/fichas.ts';
import { sello } from '../src/lib/sello.ts';

test.each(fichas().map((r) => [basename(r), r]))('%s: inglés y japonés están al día con el español', (_, ruta) => {
  const datos = parse(readFileSync(ruta, 'utf8')) as { sello?: string };
  expect(datos.sello, 'actualiza en y ja, y luego corre "npm run sellar -- <archivo>"').toBe(sello(datos));
});
