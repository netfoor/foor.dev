// Revisa lo que de verdad se publica: corre `npm run build` antes.
import { existsSync, globSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { describe, expect, test } from 'vitest';
import videos from '../src/contenido/videos.json';

const DIST = 'dist';
const htmls = globSync('**/*.html', { cwd: DIST }).sort();
const leer = (r: string) => readFileSync(join(DIST, r), 'utf8');
const paginas = htmls.filter((r) => /^(es|en|ja)\//.test(r));

test('cada página existe en los tres idiomas', () => {
  const de = (i: string) => paginas.filter((r) => r.startsWith(`${i}/`)).map((r) => r.slice(3));
  expect(de('es').length).toBeGreaterThan(10);
  expect(de('en')).toEqual(de('es'));
  expect(de('ja')).toEqual(de('es'));
});

describe.each(htmls)('%s', (ruta) => {
  const html = leer(ruta);

  test('idioma, título y un solo h1', () => {
    if (/^(es|en|ja)\//.test(ruta)) {
      expect(html).toContain(`<html lang="${ruta.slice(0, 2)}"`);
      expect(html.match(/hreflang="(es|en|ja|x-default)" href="https:/g)).toHaveLength(4);
      expect(html).toMatch(/<meta name="description" content="[^"]{20,}"/);
    }
    expect(html).toMatch(/<title>[^<]+<\/title>/);
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
  });

  test('sin emojis: siempre íconos', () => expect(html.match(/\p{Extended_Pictographic}/gu)?.filter((c) => !'©®™'.includes(c)) ?? []).toEqual([]));

  test('nada que la CSP bloquee', () => {
    expect(html).not.toMatch(/<style|\sstyle="|\son[a-z]+="|javascript:/i);
    for (const [, atributos] of html.matchAll(/<script([^>]*)>/g)) expect(atributos).toMatch(/src="\/activos\/|application\/ld\+json/);
    expect(html).not.toMatch(/<iframe/);
  });

  test('los enlaces e imágenes internos existen', () => {
    const refs = [...html.matchAll(/(?:href|src|poster)="(\/[^"]*)"/g)].map((m) => m[1]!)
      .concat([...html.matchAll(/srcset="([^"]*)"/g)].flatMap((m) => m[1]!.split(', ').map((x) => x.trim().split(' ')[0]!)));
    for (const ref of refs) {
      const [camino, ancla] = ref.split('#') as [string, string?];
      if (camino.startsWith('/videos/')) { expect(Object.keys(videos)).toContain(camino.slice(8, -4)); continue; }
      const archivo = camino.endsWith('/') ? `${camino}index.html` : camino;
      expect(existsSync(join(DIST, archivo)), ref).toBe(true);
      if (ancla) expect(leer(archivo), ref).toContain(`id="${ancla}"`);
    }
  });
});

test('un solo correo público y ningún teléfono', () => {
  const todo = htmls.map(leer).join('\n');
  expect(new Set(todo.match(/[\w.+-]+@[\w-]+\.[a-z.]+/gi))).toEqual(new Set(['fortino.romero.man@gmail.com']));
  expect(todo).not.toMatch(/tel:|\+52|wa\.me/);
});

test('las imágenes no llevan ubicación ni datos de cámara', async () => {
  const imagenes = [...globSync('dist/activos/*.{webp,jpg,jpeg,png,avif}'), ...globSync('src/medios/**/*.*')];
  expect(imagenes.length).toBeGreaterThan(20);
  await Promise.all(imagenes.map(async (r) => {
    const m = await sharp(r).metadata();
    expect([r, m.exif, m.xmp, m.iptc]).toEqual([r, undefined, undefined, undefined]);
  }));
}, 30_000);

test('las redirecciones del sitio anterior llegan a páginas que existen', () => {
  const [, tabla] = readFileSync('infra/funcion.js', 'utf8').match(/var VIEJAS = \{([\s\S]*?)\};/)!;
  for (const [, destino] of tabla!.matchAll(/: '([^']*)'/g)) {
    const [camino, ancla] = destino!.split('#') as [string, string?];
    expect(existsSync(join(DIST, 'es', camino, 'index.html')), destino).toBe(true);
    if (ancla) expect(leer(join('es', camino, 'index.html'))).toContain(`id="${ancla}"`);
  }
});
