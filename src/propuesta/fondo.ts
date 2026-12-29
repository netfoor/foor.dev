/** La estación sigue por toda la página: algo que cae al fondo y plantas de laguna en el pie. */
import { pintarHoja, PETALOS, HOJAS, TONOS } from './hojas.ts';
import type { Estacion } from './personaje.ts';

type Cosa = { x: number; y: number; v: number; f: number; t: number; a: number };
type Junco = { x: number; alto: number; ladea: number; f: number; punta: boolean };
/** tallo, tallo claro, espiga, luz */
const PLANTA: Record<Estacion, [string, string, string, string][]> = {
  primavera: [['#a9cda0', '#c4dfb9', '#f0a9bf', '#f9d3de'], ['#28483a', '#35604a', '#a75f7c', '#d98aa5']],
  verano: [['#8cc3a4', '#aed8bd', '#b98a5c', '#cfa77d'], ['#174539', '#216050', '#6b4a2e', '#8b6440']],
  otono: [['#dcbf8a', '#ead6ae', '#e0a765', '#f1cf9d'], ['#4a361f', '#64492a', '#87552c', '#a87240']],
  invierno: [['#c3cfdd', '#d8e1eb', '#aebdcf', '#c9d5e3'], ['#263242', '#35445a', '#5f718a', '#8496ae']],
};

export function montarFondo(cielo: HTMLCanvasElement, pie: HTMLCanvasElement, heroe: HTMLElement) {
  const html = document.documentElement, c = cielo.getContext('2d')!, p = pie.getContext('2d')!;
  let W = 0, H = 0, PW = 0, PH = 0, reloj = 0, estacion: Estacion = 'invierno', noche = false;
  let cosas: Cosa[] = [], juncos: Junco[] = [], pieVisible = false;
  const px = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) => { g.fillStyle = color; g.fillRect(Math.round(x), Math.round(y), w, h); };

  function nueva(inicio = false): Cosa {
    // Casi todo cae por los márgenes, para no estorbar la lectura.
    const lado = Math.random(), margen = Math.max(0.1, (W - 290) / 2 / W);
    const x = lado < 0.4 ? Math.random() * margen : lado < 0.8 ? 1 - Math.random() * margen : Math.random();
    const sube = estacion === 'verano';
    return { x: x * W, y: inicio ? Math.random() * H : sube ? H + 4 : -6, v: 0.1 + Math.random() * 0.16, f: Math.random() * 6, t: Math.floor(Math.random() * 6), a: 0.35 + Math.random() * 0.4 };
  }

  function preparar() {
    const U = innerWidth < 640 ? 3 : 4, b = pie.getBoundingClientRect();
    W = cielo.width = Math.ceil(cielo.clientWidth / U); H = cielo.height = Math.ceil(cielo.clientHeight / U);
    PW = pie.width = Math.ceil(b.width / U); PH = pie.height = Math.ceil(b.height / U);
    estacion = html.dataset.estacion as Estacion;
    noche = html.dataset.tema ? html.dataset.tema === 'oscuro' : matchMedia('(prefers-color-scheme: dark)').matches;
    const n = html.dataset.fondo === 'arriba' ? 0 : W * (estacion === 'invierno' ? 0.13 : estacion === 'verano' ? 0.035 : 0.05);
    cosas = Array.from({ length: Math.round(n) }, () => nueva(true));
    const chico = PW < 200, ancho = chico ? PW * 0.3 : Math.min(56, Math.max(20, (PW - 280) / 2 - 16)), por = chico ? 5 : 9;
    juncos = [0, 1].flatMap((lado) => Array.from({ length: por }, (_, i) => {
      const cerca = (i + 0.4 + Math.random() * 0.4) / por;
      return { x: lado ? PW - 2 - cerca * ancho : 2 + cerca * ancho, alto: PH * (chico ? 0.2 : 0.84) * (1 - cerca * 0.62) * (0.72 + Math.random() * 0.28), ladea: (lado ? -1 : 1) * (2 + Math.random() * 7), f: Math.random() * 6, punta: i % 3 !== 1 };
    }));
  }

  function mover() {
    reloj++;
    cosas = cosas.map((k) => {
      k.y += estacion === 'verano' ? -k.v : k.v; k.x += Math.sin(reloj / 30 + k.f) * 0.18;
      return k.y > H + 6 || k.y < -8 ? nueva() : k;
    });
  }

  function pintarCielo() {
    c.clearRect(0, 0, W, H);
    for (const k of cosas) {
      c.globalAlpha = k.a;
      if (estacion === 'invierno') px(c, k.x, k.y, k.t < 2 ? 2 : 1, k.t < 2 ? 2 : 1, noche ? '#c9d6e8' : '#b9c9de');
      else if (estacion === 'verano') {
        if (noche) { c.globalAlpha = Math.max(0, Math.sin(reloj / 24 + k.f)) * 0.8; px(c, k.x, k.y, 1, 1, '#e6ff8a'); }
        else { px(c, k.x + 1, k.y, 2, 1, '#8fd0de'); px(c, k.x, k.y + 1, 1, 2, '#8fd0de'); px(c, k.x + 3, k.y + 1, 1, 2, '#8fd0de'); px(c, k.x + 1, k.y + 3, 2, 1, '#8fd0de'); }
      } else {
        const otono = estacion === 'otono', giros = otono ? HOJAS[k.t]! : PETALOS[k.t % 3]!;
        pintarHoja(c, giros[Math.floor(reloj / 11 + k.f * 5) % giros.length]!, k.x, k.y, TONOS[otono ? ['rojo', 'naranja', 'oro'][k.t % 3]! : k.t % 2 ? 'rosa' : 'rosaFuerte']!);
      }
    }
    c.globalAlpha = 1;
  }

  function pintarPie() {
    p.clearRect(0, 0, PW, PH);
    const [tallo, claro, espiga, luz] = PLANTA[estacion][noche ? 1 : 0]!;
    for (const { x, alto, ladea, f, punta } of juncos) {
      const en = (h: number) => { const q = h / alto; return x + ladea * q * q + Math.sin(reloj / 34 + f + q * 1.6) * 2.4 * q * q; };
      for (let h = 0; h < alto; h++) {
        px(p, en(h), PH - h, h < alto * 0.55 ? 2 : 1, 1, tallo);
        if (h % 7 < 2) px(p, en(h), PH - h, 1, 1, claro);
      }
      // Hojas largas que salen del tallo.
      for (const [q, s] of [[0.28, 1], [0.46, -1]] as const) for (let k = 0; k < alto * 0.2; k++) px(p, en(alto * q) + s * (1 + k * 0.45), PH - alto * q - k + (k * k) / (alto * 0.34), 1, 1, k % 5 ? tallo : claro);
      if (!punta) continue;
      const X = en(alto), Y = PH - alto;
      if (estacion === 'otono') for (let k = 0; k < 9; k++) { px(p, X + Math.sign(ladea) * k * 0.6, Y - 5 + k * 0.9, 2, 1, k % 2 ? espiga : luz); px(p, X + Math.sign(ladea) * (k * 0.6 + 2), Y - 3 + k, 1, 1, espiga); }
      else if (estacion === 'primavera') { px(p, X - 1, Y - 1, 3, 1, espiga); px(p, X, Y - 2, 1, 3, espiga); px(p, X, Y - 1, 1, 1, luz); }
      else { px(p, X, Y - 8, 2, 8, espiga); px(p, X, Y - 7, 1, 5, luz); px(p, X, Y - 10, 1, 2, tallo); if (estacion === 'invierno') px(p, X - 1, Y - 9, 4, 1, noche ? '#a9b8cc' : '#ffffff'); }
    }
  }

  const pintar = () => { pintarCielo(); pintarPie(); };
  let quieto = matchMedia('(prefers-reduced-motion: reduce)').matches, antes = 0, bajo = false;
  function ciclo(t: number) {
    requestAnimationFrame(ciclo);
    if (quieto || !bajo || t - antes < 50) return;
    antes = t; mover(); pintarCielo(); if (pieVisible) pintarPie();
  }
  const rehacer = () => { preparar(); pintar(); };
  const mide = () => { bajo = heroe.getBoundingClientRect().bottom < innerHeight; };
  rehacer(); mide(); requestAnimationFrame(ciclo);
  addEventListener('scroll', mide, { passive: true });
  new IntersectionObserver(([e]) => { pieVisible = e!.isIntersecting; }).observe(pie);
  let espera = 0;
  addEventListener('resize', () => { clearTimeout(espera); espera = window.setTimeout(() => { if (Math.ceil(cielo.clientWidth / (innerWidth < 640 ? 3 : 4)) !== W) rehacer(); mide(); }, 150); });
  document.fonts.ready.then(rehacer);
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', rehacer);
  return { rehacer, pausar: (v: boolean) => { quieto = v; } };
}
