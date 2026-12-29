/**
 * Marca las traducciones como revisadas contra el español actual.
 *   npm run sellar                 muestra qué fichas cambiaron en español
 *   npm run sellar -- <archivo>…   sella esas fichas (después de actualizar en y ja)
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import { parse } from 'yaml';
import { fichas } from './fichas.ts';
import { sello } from '../src/lib/sello.ts';

const pedidas = process.argv.slice(2).map((p) => basename(p, '.yaml'));
const todas = fichas();
for (const p of pedidas) if (!todas.some((r) => basename(r, '.yaml') === p)) throw new Error(`No existe la ficha ${p}`);

for (const ruta of todas) {
  const crudo = readFileSync(ruta, 'utf8');
  const datos = parse(crudo) as { sello?: string };
  const nuevo = sello(datos);
  if (datos.sello === nuevo) continue;
  if (!pedidas.includes(basename(ruta, '.yaml'))) { console.log(`por revisar  ${ruta}`); continue; }
  writeFileSync(ruta, /^sello:.*$/m.test(crudo) ? crudo.replace(/^sello:.*$/m, `sello: "${nuevo}"`) : `sello: "${nuevo}"\n${crudo}`);
  console.log(`sellada      ${ruta}`);
}
