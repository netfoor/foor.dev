/**
 * Regresa el japonés al español con Amazon Translate para comparar el sentido con el original.
 * No corrige nada: escribe una tabla para leerla. Solo envía textos que ya son públicos en el sitio.
 *   AWS_PROFILE=… node scripts/revisar-ja.ts [ficha…] > /tmp/revision.md
 */
import { execFile } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { promisify } from 'node:util';
import { parse } from 'yaml';
import { fichas } from './fichas.ts';

const correr = promisify(execFile);
const pedidas = process.argv.slice(2).map((p) => basename(p, '.yaml'));
type Par = { donde: string; es: string; ja: string };

function pares(nodo: unknown, donde: string): Par[] {
  if (!nodo || typeof nodo !== 'object') return [];
  const n = nodo as Record<string, unknown>;
  if (typeof n.es === 'string' && typeof n.ja === 'string') return n.es === n.ja ? [] : [{ donde, es: n.es, ja: n.ja }];
  return Object.entries(n).flatMap(([k, v]) => pares(v, `${donde}.${k}`));
}

const plano = (t: string) => t.trim().replace(/\s*\n\s*/g, ' ').replaceAll('|', '/');
const todos = fichas()
  .filter((r) => !pedidas.length || pedidas.includes(basename(r, '.yaml')))
  .flatMap((r) => pares(parse(readFileSync(r, 'utf8')), basename(r, '.yaml')));

const salida: string[] = [];
for (let i = 0; i < todos.length; i += 6) {
  salida.push(...await Promise.all(todos.slice(i, i + 6).map(async ({ donde, es, ja }) => {
    const { stdout } = await correr('aws', ['translate', 'translate-text', '--region', 'us-east-1', '--source-language-code', 'ja',
      '--target-language-code', 'es-MX', '--text', ja, '--query', 'TranslatedText', '--output', 'text']);
    return `| ${donde} | ${plano(es)} | ${plano(ja)} | ${plano(stdout)} |`;
  })));
}
console.log(`| Texto | Español | Japonés | Japonés de regreso |\n| --- | --- | --- | --- |\n${salida.join('\n')}`);
