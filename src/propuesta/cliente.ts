import { montar } from './escena.ts';
import { montarFondo } from './fondo.ts';

const html = document.documentElement;
const heroe = document.querySelector<HTMLElement>('.heroe')!;
const escena = montar(heroe.querySelector('canvas')!);
const fondo = montarFondo(document.querySelector('.cielo')!, document.querySelector('.juncos')!, heroe);
const rehacer = () => { escena.rehacer(); fondo.rehacer(); };
const oscuro = () => (html.dataset.tema ? html.dataset.tema === 'oscuro' : matchMedia('(prefers-color-scheme: dark)').matches);

// Los 24 periodos del calendario solar japonés (fechas aproximadas: varían un día según el año).
const PERIODOS: [string, string, Record<string, string>][] = [
  ['01-05', '小寒', { es: 'frío menor', en: 'lesser cold', ja: 'しょうかん' }], ['01-20', '大寒', { es: 'frío mayor', en: 'greater cold', ja: 'だいかん' }],
  ['02-04', '立春', { es: 'comienza la primavera', en: 'start of spring', ja: 'りっしゅん' }], ['02-19', '雨水', { es: 'agua de lluvia', en: 'rain water', ja: 'うすい' }],
  ['03-05', '啓蟄', { es: 'despiertan los insectos', en: 'insects awaken', ja: 'けいちつ' }], ['03-20', '春分', { es: 'equinoccio de primavera', en: 'spring equinox', ja: 'しゅんぶん' }],
  ['04-05', '清明', { es: 'claridad y pureza', en: 'clear and bright', ja: 'せいめい' }], ['04-20', '穀雨', { es: 'lluvia para el grano', en: 'grain rain', ja: 'こくう' }],
  ['05-05', '立夏', { es: 'comienza el verano', en: 'start of summer', ja: 'りっか' }], ['05-21', '小満', { es: 'el grano se llena', en: 'grain fills', ja: 'しょうまん' }],
  ['06-06', '芒種', { es: 'siembra del grano', en: 'grain in ear', ja: 'ぼうしゅ' }], ['06-21', '夏至', { es: 'solsticio de verano', en: 'summer solstice', ja: 'げし' }],
  ['07-07', '小暑', { es: 'calor menor', en: 'lesser heat', ja: 'しょうしょ' }], ['07-23', '大暑', { es: 'calor mayor', en: 'greater heat', ja: 'たいしょ' }],
  ['08-07', '立秋', { es: 'comienza el otoño', en: 'start of autumn', ja: 'りっしゅう' }], ['08-23', '処暑', { es: 'cede el calor', en: 'heat subsides', ja: 'しょしょ' }],
  ['09-07', '白露', { es: 'rocío blanco', en: 'white dew', ja: 'はくろ' }], ['09-23', '秋分', { es: 'equinoccio de otoño', en: 'autumn equinox', ja: 'しゅうぶん' }],
  ['10-08', '寒露', { es: 'rocío frío', en: 'cold dew', ja: 'かんろ' }], ['10-23', '霜降', { es: 'cae la escarcha', en: 'frost falls', ja: 'そうこう' }],
  ['11-07', '立冬', { es: 'comienza el invierno', en: 'start of winter', ja: 'りっとう' }], ['11-22', '小雪', { es: 'nieve menor', en: 'lesser snow', ja: 'しょうせつ' }],
  ['12-07', '大雪', { es: 'nieve mayor', en: 'greater snow', ja: 'たいせつ' }], ['12-22', '冬至', { es: 'solsticio de invierno', en: 'winter solstice', ja: 'とうじ' }],
];
function periodo() {
  const e = html.dataset.estacion!;
  const f = new Date();
  const hoy = `${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`;
  const dia = e !== html.dataset.auto ? { primavera: '04-06', verano: '07-08', otono: '10-24', invierno: '12-23' }[e]! : hoy;
  const p = PERIODOS.filter(([d]) => d <= dia).at(-1) ?? PERIODOS.at(-1)!;
  document.querySelector('[data-kanji]')!.textContent = p[1];
  document.querySelector('[data-glosa]')!.textContent = p[2][html.lang]!;
}

function marcar() {
  for (const b of document.querySelectorAll<HTMLButtonElement>('button[data-pon]')) {
    const [k, v] = b.dataset.pon!.split('=') as [string, string];
    b.setAttribute('aria-pressed', String(html.dataset[k] === v));
  }
  document.querySelector('[data-tema-boton]')!.setAttribute('aria-pressed', String(oscuro()));
  periodo();
}
const guardar = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* sin almacenamiento */ } };

for (const b of document.querySelectorAll<HTMLButtonElement>('button[data-pon]')) b.addEventListener('click', () => {
  const [k, v] = b.dataset.pon!.split('=') as [string, string];
  html.dataset[k] = v;
  try { sessionStorage.setItem(`p-${k}`, v); } catch { /* sin almacenamiento */ }
  marcar(); rehacer();
});
document.querySelector('[data-tema-boton]')!.addEventListener('click', () => {
  html.dataset.tema = oscuro() ? 'claro' : 'oscuro'; guardar('tema', html.dataset.tema); marcar(); rehacer();
});
const pausa = document.querySelector<HTMLButtonElement>('[data-pausa]')!;
const pintarPausa = () => pausa.setAttribute('aria-pressed', String(escena.quieto));
pausa.addEventListener('click', () => { escena.pausar(!escena.quieto); fondo.pausar(escena.quieto); pintarPausa(); });
pintarPausa(); marcar();
