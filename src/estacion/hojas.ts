/** Hojas y pétalos en pixeles. "X" color, "o" vena o sombra, "l" luz. */
const ARCE_M = ['...X...', '.X.X.X.', '.XXlXX.', 'XXXlXXX', '.XXlXX.', '.X.o.X.', '...o...'];
const ARCE_C = ['..X..', 'X.X.X', '.XlX.', 'XXoXX', '..o..'];
const GINKGO = ['XX.XX', 'XXlXX', '.XlX.', '..o..', '..o..'];
const ARCE_P = ['X.X', 'XlX', '.o.'];
const PETALO_G = ['.XX.', 'XllX', 'XlXX', '.XX.', '..o.'];
const PETALO_C = ['XX.', 'XlX', '.X.'];

const gira = (m: string[]) => [...m[0]!].map((_, i) => m.map((f) => f[i]).reverse().join(''));
const espejo = (m: string[]) => m.map((f) => [...f].reverse().join(''));
/** Vista de canto: se queda con la mitad de las columnas, como si la hoja diera la vuelta. */
const canto = (m: string[]) => m.map((f) => [...f].filter((_, i) => i % 2 === (f.length >> 1) % 2).join(''));
const vuelta = (m: string[]) => { const g = gira(m); return [m, canto(m), espejo(m), canto(g), g, canto(g), espejo(g), canto(m)]; };

export const HOJAS = [ARCE_C, ARCE_P, GINKGO, ARCE_M, ARCE_P, GINKGO].map(vuelta);
export const PETALOS = [PETALO_G, PETALO_C, PETALO_C].map(vuelta);
export const TONOS: Record<string, [string, string, string]> = {
  rojo: ['#d4452c', '#8f2718', '#f0785a'], naranja: ['#e87a2c', '#a8481a', '#ffab5e'], oro: ['#efb23a', '#b57a1c', '#ffdc7d'],
  rosa: ['#f4b4c8', '#d98aa5', '#ffe0e9'], rosaFuerte: ['#eb9ab4', '#c96f8d', '#fbd0dc'],
};

export function pintarHoja(g: CanvasRenderingContext2D, d: string[], x: number, y: number, tono: [string, string, string]) {
  const X = Math.round(x - d[0]!.length / 2), Y = Math.round(y - d.length);
  d.forEach((fila, j) => [...fila].forEach((k, i) => { if (k !== '.') { g.fillStyle = tono[k === 'X' ? 0 : k === 'o' ? 1 : 2]; g.fillRect(X + i, Y + j, 1, 1); } }));
}
