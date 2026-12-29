/** El mismo lugar en las cuatro estaciones, en pixeles. El volcán es el Popocatépetl. */
import { HOJAS, PETALOS, TONOS } from './hojas.ts';
import { COLORES, dibujo, type Estacion, type Nombre, type Pose } from './personaje.ts';

type Paleta = { monte: string; cumbre: string; loma: string; suelo: string; orilla: string; tronco: string; copa: [string, string, string]; cae: string[]; astro: string; farol: string; luz: string };
const DIA: Record<Estacion, Paleta> = {
  primavera: { monte: '#e2e5f1', cumbre: '#f4f6fb', loma: '#e3eed8', suelo: '#c4dcae', orilla: '#a9c98f', tronco: '#7a5a4a', copa: ['#f9d3de', '#f4b4c8', '#e58fab'], cae: ['#f4b4c8', '#eea0b8'], astro: '#ffe9b8', farol: '#a9adb5', luz: '#ffe39a' },
  verano: { monte: '#d8e8f3', cumbre: '#eef6fb', loma: '#8fd0de', suelo: '#f3e2b8', orilla: '#e3cb90', tronco: '#7a5a3c', copa: ['#9fce6c', '#74b255', '#4d8f45'], cae: [], astro: '#ffc94d', farol: '#a9adb5', luz: '#ffe39a' },
  otono: { monte: '#ece2dc', cumbre: '#f8f3ef', loma: '#f1dcbc', suelo: '#e2c48e', orilla: '#cda766', tronco: '#6b4632', copa: ['#f6a94a', '#e5722f', '#c4431f'], cae: ['#e5722f', '#d4452c', '#efa53a'], astro: '#ffdfa0', farol: '#a9adb5', luz: '#ffe39a' },
  invierno: { monte: '#dde4ee', cumbre: '#f1f5fa', loma: '#e3eaf3', suelo: '#d3deeb', orilla: '#bccbdd', tronco: '#7d6d66', copa: ['#ffffff', '#e3ebf5', '#c7d4e4'], cae: ['#b9c9de', '#cbd8e8'], astro: '#f3ead0', farol: '#9ba3b0', luz: '#ffe39a' },
};
const NOCHE: Record<Estacion, Paleta> = {
  primavera: { monte: '#171a24', cumbre: '#2b3040', loma: '#16201a', suelo: '#22301f', orilla: '#35492d', tronco: '#5d463c', copa: ['#f3b6c8', '#d98aa5', '#a75f7c'], cae: ['#f3b6c8', '#d98aa5'], astro: '#efe8cf', farol: '#565b66', luz: '#ffcf70' },
  verano: { monte: '#131b26', cumbre: '#223042', loma: '#143a49', suelo: '#3a3323', orilla: '#554a30', tronco: '#54402c', copa: ['#5f9a52', '#3f7741', '#295430'], cae: ['#e6ff8a'], astro: '#efe8cf', farol: '#565b66', luz: '#ffcf70' },
  otono: { monte: '#1d1819', cumbre: '#352c2b', loma: '#241c15', suelo: '#38291a', orilla: '#573d22', tronco: '#5a3c2b', copa: ['#f09a45', '#cf5f2a', '#96361d'], cae: ['#e5722f', '#d4452c', '#efa53a'], astro: '#f4dfae', farol: '#565b66', luz: '#ffcf70' },
  invierno: { monte: '#161b25', cumbre: '#39445a', loma: '#19202b', suelo: '#2a3444', orilla: '#465469', tronco: '#544a48', copa: ['#e9f0fa', '#b9c7da', '#8496ae'], cae: ['#ffffff', '#c9d6e8'], astro: '#f1ecdc', farol: '#565b66', luz: '#ffcf70' },
};

const azar = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
type Grano = { x: number; y: number; v: number; f: number; t: number; c: string; tono: [string, string, string] };
type Tope = { x: number; y: number; w: number; capa: Float32Array };

export function montar(lienzo: HTMLCanvasElement, tapas: HTMLElement[]) {
  const html = document.documentElement;
  const g = lienzo.getContext('2d')!;
  const fondo = document.createElement('canvas');
  let W = 0, H = 0, U = 4, piso = 0, noche = false, estacion: Estacion = 'invierno', pal = DIA.invierno;
  let nieve = new Float32Array(0), topes: Tope[] = [];
  let granos: Grano[] = [], caidos: { x: number; y: number; c: string; l: string }[] = [], reloj = 0;
  const yo = { x: 0, dir: 1, pose: 'parado' as Pose, hasta: 90, alto: 0, v: 0 };

  const px = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) => { c.fillStyle = color; c.fillRect(Math.round(x), Math.round(y), w, h); };
  const disco = (c: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string) => {
    for (let y = -r; y <= r; y++) { const m = Math.floor(Math.sqrt(r * r - y * y + r * 0.6)); px(c, cx - m, cy + y, m * 2 + 1, 1, color); }
  };

  function arbol(c: CanvasRenderingContext2D, x: number, base: number, e: number) {
    const linea = (x1: number, y1: number, x2: number, y2: number, a: number) => {
      const n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1));
      for (let i = 0; i <= n; i++) {
        const X = x + (x1 + ((x2 - x1) * i) / n) * e, Y = base + (y1 + ((y2 - y1) * i) / n) * e, A = Math.max(1, Math.round(a * e));
        px(c, X, Y, A, Math.ceil(e), pal.tronco);
        if (estacion === 'invierno' && Math.abs(x2 - x1) > Math.abs(y2 - y1) * 0.5) px(c, X, Y - 1, A, 1, pal.copa[0]);
      }
    };
    linea(-1, 0, 0, -9, 5); linea(0, -9, 3, -18, 4); linea(3, -17, 13, -29, 2); linea(2, -14, -9, -25, 2); linea(4, -18, 3, -34, 2);
    if (estacion === 'invierno') {
      linea(13, -29, 21, -33, 1); linea(8, -23, 18, -24, 1); linea(-9, -25, -17, -28, 1); linea(-5, -21, -14, -20, 1); linea(3, -30, -4, -38, 1); linea(4, -32, 10, -40, 1); linea(-9, -25, -11, -33, 1);
      return;
    }
    const bolas = [[-13, -26, 8], [-5, -34, 10], [7, -39, 10], [17, -32, 9], [22, -25, 6], [4, -28, 9], [-18, -21, 5], [13, -24, 6]].map((b) => b.map((n) => n * e) as [number, number, number]);
    const R = 34 * e;
    for (let j = -Math.ceil(54 * e); j < 0; j++) for (let i = -Math.ceil(R); i < R; i++) {
      let mejor = -9;
      for (const [bx, by, r] of bolas) { const d = r - Math.hypot(i - bx, (j - by) * 1.12); if (d > mejor) mejor = d; }
      const ruido = azar(i * 3.1 + j * 71.7);
      if (mejor < 0 || (mejor < 1.3 && ruido < 0.45)) continue;
      const luz = -(i * 0.45 + (j + 31 * e) * 0.9) / (13 * e) + (ruido - 0.5) * 0.9;
      px(c, x + i, base + j, 1, 1, pal.copa[luz > 0.45 ? 0 : luz > -0.55 ? 1 : 2]);
    }
  }

  function farol(c: CanvasRenderingContext2D, x: number, base: number) {
    const f = pal.farol, s = noche ? '#3d424c' : '#8b909a';
    px(c, x + 2, base - 2, 9, 2, s); px(c, x + 5, base - 9, 3, 7, f); px(c, x + 7, base - 9, 1, 7, s);
    px(c, x + 2, base - 11, 9, 2, f); px(c, x + 3, base - 16, 7, 5, f); px(c, x + 5, base - 15, 3, 3, pal.luz);
    px(c, x, base - 18, 13, 2, s); px(c, x + 2, base - 20, 9, 2, f); px(c, x + 5, base - 22, 3, 2, f);
    if (estacion === 'invierno') { px(c, x, base - 19, 13, 1, pal.copa[0]); px(c, x + 2, base - 21, 9, 1, pal.copa[0]); px(c, x + 5, base - 23, 3, 1, pal.copa[0]); }
    if (noche) { c.globalAlpha = 0.09; disco(c, x + 6, base - 14, 11, pal.luz); disco(c, x + 6, base - 14, 7, pal.luz); c.globalAlpha = 1; }
  }

  function sombrilla(c: CanvasRenderingContext2D, x: number, base: number) {
    const [a, b] = noche ? ['#a8513f', '#b9b2a2'] : ['#ee6c4d', '#fff6e4'];
    px(c, x, base - 21, 1, 21, noche ? '#777' : '#9a8f80');
    for (let i = 0; i < 7; i++) { const m = [3, 6, 8, 10, 11, 12, 12][i]!; for (let k = -m; k <= m; k++) px(c, x + k, base - 27 + i, 1, 1, Math.floor((k + 12) / 5) % 2 ? b! : a!); }
    px(c, x + 6, base - 1, 14, 1, noche ? '#33607a' : '#4f9fc4');
  }

  function preparar() {
    const caja = lienzo.getBoundingClientRect();
    U = caja.width < 640 ? 3 : 4;
    W = Math.ceil(caja.width / U); H = Math.ceil(caja.height / U);
    lienzo.width = fondo.width = W; lienzo.height = fondo.height = H;
    piso = H - 12;
    estacion = html.dataset.estacion as Estacion;
    noche = html.dataset.tema ? html.dataset.tema === 'oscuro' : matchMedia('(prefers-color-scheme: dark)').matches;
    pal = (noche ? NOCHE : DIA)[estacion];
    const chico = W < 200;
    const c = fondo.getContext('2d')!;
    c.clearRect(0, 0, W, H);

    if (noche) for (let i = 0; i < W * 0.16; i++) { c.globalAlpha = 0.15 + azar(i) * 0.4; px(c, azar(i + 9) * W, azar(i + 99) * (piso - 30), 1, 1, '#dfe6f5'); }
    c.globalAlpha = 1;
    // Sol o luna.
    const sx = W * (chico ? 0.84 : 0.86), sy = piso - (chico ? 50 : 66), sr = estacion === 'verano' && !noche ? 10 : 7;
    if (estacion === 'verano' && !noche) { c.globalAlpha = 0.18; disco(c, sx, sy, 15, pal.astro); c.globalAlpha = 1; }
    c.globalAlpha = noche ? 0.9 : 1; disco(c, sx, sy, sr, pal.astro); c.globalAlpha = 1;

    // Volcán.
    const mx = W * (chico ? 0.6 : 0.66), alto = chico ? 34 : 46, media = chico ? 58 : 100;
    for (let i = -media; i <= media; i++) {
      const d = Math.abs(i) / media;
      const h = Math.round(Math.min(alto - 2, alto * Math.pow(1 - d, 1.55) * 1.12) + (azar(Math.floor(i / 3)) - 0.5) * 2);
      if (h <= 0) continue;
      px(c, mx + i, piso - h, 1, h, pal.monte);
      const nevado = alto * (estacion === 'invierno' ? 0.5 : estacion === 'verano' ? 0.84 : 0.7) + (azar(i * 7.3) - 0.5) * 7;
      if (h > nevado) px(c, mx + i, piso - h, 1, Math.round(h - nevado), pal.cumbre);
    }
    // Loma, o el mar en verano.
    if (estacion === 'verano') px(c, 0, piso - 9, W, 9, pal.loma);
    else for (let i = 0; i < W; i++) { const h = Math.round(7 + Math.sin(i / 23) * 3 + Math.sin(i / 9 + 2) * 1.2); px(c, i, piso - h, 1, h, pal.loma); }
    // Suelo.
    px(c, 0, piso, W, H - piso, pal.suelo); px(c, 0, piso, W, 1, pal.orilla);
    for (let i = 0; i < W * 0.5; i++) px(c, azar(i * 5) * W, piso + 2 + azar(i * 11) * 6, 1 + Math.round(azar(i)), 1, pal.orilla);
    arbol(c, W * (chico ? 0.17 : 0.13), piso + 1, chico ? 0.8 : 1.15);
    farol(c, W * (chico ? 0.8 : 0.83), piso + 1);
    if (estacion === 'verano' && !chico) sombrilla(c, W * 0.72, piso + 1);

    nieve = new Float32Array(W); caidos = [];
    if (estacion === 'invierno') for (let i = 0; i < W; i++) nieve[i] = 1 + azar(Math.floor(i / 4)) * 1.4;
    if (estacion === 'otono' || estacion === 'primavera') for (let i = 0; i < 46; i++) {
      const cerca = i < 28; caidos.push({ x: cerca ? W * 0.13 + (azar(i + 5) - 0.5) * 70 : azar(i + 5) * W, y: piso + Math.floor(azar(i + 77) * 4), ...hoja() });
    }
    topes = tapas.slice(0, html.dataset.enlaces === 'boton' ? 1 : undefined).map((e) => {
      const b = e.getBoundingClientRect(), w = Math.round(b.width / U);
      return { x: Math.round((b.left - caja.left) / U), y: Math.round((b.top - caja.top) / U), w, capa: new Float32Array(w).map((_, i) => (i > 1 && i < w - 2 ? 1 : 0)) };
    }).filter((x) => x.w);
    const cuantos = estacion === 'invierno' ? W * 0.24 : estacion === 'verano' ? (noche ? 16 : 0) : W * (estacion === 'otono' ? 0.1 : 0.12);
    granos = Array.from({ length: Math.round(cuantos) }, (_, i) => nuevo(i, true));
    yo.x = yo.x ? Math.min(yo.x, W - 24) : W * (chico ? 0.4 : 0.42);
  }

  function hoja() {
    const k = estacion === 'otono' ? (['rojo', 'naranja', 'oro'] as const)[Math.floor(Math.random() * 3)]! : 'rosaFuerte';
    return { c: TONOS[k]![0], l: TONOS[k]![2] };
  }

  function nuevo(i: number, inicio = false): Grano {
    const c = pal.cae[i % pal.cae.length] ?? '#fff';
    const tono = TONOS[estacion === 'otono' ? ['rojo', 'naranja', 'oro', 'oro', 'rojo', 'naranja'][i % 6]! : i % 2 ? 'rosa' : 'rosaFuerte']!;
    if (estacion === 'verano') return { x: Math.random() * W, y: piso - 4 - Math.random() * 34, v: 0, f: Math.random() * 6, t: 1, c, tono };
    const sobre = estacion === 'invierno' && Math.random() < 0.18 && topes[Math.floor(Math.random() * topes.length)];
    return { x: sobre ? sobre.x + Math.random() * sobre.w : Math.random() * (W + 30) - 15, y: inicio ? Math.random() * piso : -2, v: 0.16 + Math.random() * (estacion === 'invierno' ? 0.32 : 0.2), f: Math.random() * 6, t: estacion === 'invierno' ? (Math.random() < 0.3 ? 2 : 1) : i % 6, c, tono };
  }

  function mover() {
    reloj++;
    granos.forEach((p, i) => {
      if (estacion === 'verano') { p.x += Math.sin(reloj / 22 + p.f) * 0.3; p.y += Math.cos(reloj / 31 + p.f * 2) * 0.2; return; }
      p.y += p.v; p.x += Math.sin(reloj / 26 + p.f) * (estacion === 'invierno' ? 0.16 : 0.34) - 0.05;
      if (estacion === 'invierno') for (const { x, y, w, capa } of topes) {
        const k = Math.floor(p.x) - x;
        if (k < 0 || k >= w || p.y < y - capa[k]! - 1 || p.y > y + 1) continue;
        if (capa[k]! < Math.min(4, k + 0.5, w - k - 0.5)) capa[k]! += 0.5;
        granos[i] = nuevo(i); return;
      }
      if (p.y >= piso - (nieve[Math.floor(p.x)] ?? 0)) {
        const x = Math.floor(p.x);
        if (estacion === 'invierno') { if (x >= 0 && x < W && nieve[x]! < 3.4) nieve[x]! += 0.25; }
        else { caidos.push({ x, y: piso + Math.floor(Math.random() * 4), c: p.tono[0], l: p.tono[2] }); if (caidos.length > 90) caidos.shift(); }
        granos[i] = nuevo(i);
      }
    });
    // El personaje pasea, se detiene y a veces se duerme.
    if (yo.alto > 0 || yo.v > 0) { yo.alto += yo.v; yo.v -= 0.35; if (yo.alto <= 0) { yo.alto = 0; yo.v = 0; } }
    if (reloj > yo.hasta) {
      const s = Math.random();
      yo.pose = s < 0.55 ? 'pasoA' : s < 0.9 ? 'parado' : 'duerme';
      yo.hasta = reloj + 45 + Math.random() * 110;
      if (yo.pose === 'pasoA' && Math.random() < 0.4) yo.dir *= -1;
    }
    if (yo.pose === 'pasoA' && !yo.alto) {
      yo.x += yo.dir * 0.3;
      if (yo.x > W * 0.78 - 16) yo.dir = -1;
      if (yo.x < W * 0.24) yo.dir = 1;
    }
  }

  function pintar() {
    g.clearRect(0, 0, W, H); g.drawImage(fondo, 0, 0);
    if (estacion === 'verano') for (let i = 0; i < W / 9; i++) {
      const x = (azar(i) * W + reloj * 0.04 * (1 + (i % 3))) % W;
      g.globalAlpha = 0.35 + 0.35 * Math.sin(reloj / 14 + i); px(g, x, piso - 8 + (i % 4) * 2, 3 + (i % 4), 1, noche ? '#6db3c4' : '#ffffff'); g.globalAlpha = 1;
    }
    if (estacion === 'verano') for (let i = 0; i < W; i++) { const h = Math.round(1 + Math.sin(i / 7 + reloj / 30) * 0.9); if (h > 0) px(g, i, piso - h, 1, h, noche ? '#4f8794' : '#ffffff'); }
    if (estacion === 'invierno') {
      for (let i = 0; i < W; i++) { const h = Math.round(nieve[i]!); if (h) px(g, i, piso - h + 1, 1, h, noche ? '#dfe8f4' : '#ffffff'); if (h && !noche) px(g, i, piso - h, 1, 1, '#c3d1e2'); }
      for (const { x, y, capa } of topes) capa.forEach((h, i) => { const n = Math.round(h); if (n) { px(g, x + i, y - n, 1, n + 1, noche ? '#f2f6fc' : '#ffffff'); px(g, x + i, noche ? y - 1 : y - n - 1, 1, 1, '#b9c9de'); } });
    }
    for (const h of caidos) { px(g, h.x, h.y, 3, 1, h.c); px(g, h.x + 1, h.y - 1, 1, 1, h.l); }
    const parpadea = reloj % 70 < 3;
    const pose: Pose = yo.alto > 0 ? 'salta' : yo.pose === 'pasoA' ? (Math.floor(reloj / 5) % 2 ? 'pasoA' : 'pasoB') : yo.pose;
    const quien = html.dataset.personaje as Nombre, m = dibujo(quien, estacion, pose, parpadea);
    const suelo = piso + 4, brinco = pose === 'pasoB' ? 1 : 0;
    px(g, yo.x + 3, suelo, m[0]!.length - 6, 1, noche ? 'rgb(0 0 0 / .45)' : 'rgb(60 50 40 / .18)');
    m.forEach((fila, j) => [...fila].forEach((k, i) => { if (k !== '.') px(g, yo.x + (yo.dir > 0 ? i : fila.length - 1 - i), suelo - m.length + 1 + j - brinco - yo.alto, 1, 1, COLORES[quien][k]!); }));
    if (pose === 'duerme') { const z = Math.floor(reloj / 14) % 3; for (let i = 0; i <= z; i++) { const X = yo.x + m[0]!.length - 1 + i * 4, Y = suelo - 16 - i * 5; px(g, X, Y, 3, 1, '#7f8fb0'); px(g, X + 1, Y + 1, 1, 1, '#7f8fb0'); px(g, X, Y + 2, 3, 1, '#7f8fb0'); } }
    for (const p of granos) {
      if (estacion === 'verano') { const a = Math.max(0, Math.sin(reloj / 18 + p.f * 3)); g.globalAlpha = a * 0.25; px(g, p.x - 1, p.y - 1, 3, 3, p.c); g.globalAlpha = a; px(g, p.x, p.y, 1, 1, p.c); g.globalAlpha = 1; continue; }
      if (estacion === 'invierno') { px(g, p.x, p.y, p.t, p.t, p.c); continue; }
      const giros = estacion === 'otono' ? HOJAS[p.t]! : PETALOS[p.t % 3]!;
      const d = giros[Math.floor(reloj / 9 + p.f * 5) % giros.length]!;
      const X = p.x - d[0]!.length / 2, Y = p.y - d.length;
      d.forEach((fila, y) => [...fila].forEach((k, x) => { if (k !== '.') px(g, Math.round(X) + x, Math.round(Y) + y, 1, 1, p.tono[k === 'X' ? 0 : k === 'o' ? 1 : 2]); }));
    }
  }

  let quieto = matchMedia('(prefers-reduced-motion: reduce)').matches, visible = true, antes = 0;
  function ciclo(t: number) {
    requestAnimationFrame(ciclo);
    if (quieto || !visible || t - antes < 50) return;
    antes = t; mover(); pintar();
  }
  const rehacer = () => { preparar(); pintar(); };
  rehacer(); requestAnimationFrame(ciclo);
  new IntersectionObserver(([e]) => { visible = e!.isIntersecting; }).observe(lienzo);
  let ancho = innerWidth, espera = 0;
  new ResizeObserver(() => { clearTimeout(espera); espera = window.setTimeout(() => { if (innerWidth !== ancho || Math.ceil(lienzo.clientHeight / U) !== H) { ancho = innerWidth; rehacer(); } }, 120); }).observe(lienzo);
  document.fonts.ready.then(rehacer);
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', rehacer);
  // Un clic sobre el personaje lo despierta y lo hace brincar.
  lienzo.parentElement!.addEventListener('click', (e) => {
    const c = lienzo.getBoundingClientRect(), x = (e.clientX - c.left) / U, y = (e.clientY - c.top) / U;
    if (x > yo.x - 3 && x < yo.x + 20 && y > piso - 16 && !yo.alto) { yo.v = 2.4; yo.pose = 'parado'; yo.hasta = reloj + 60; }
  });
  return { rehacer, pausar: (p: boolean) => { quieto = p; }, get quieto() { return quieto; } };
}
