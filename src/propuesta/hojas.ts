/** Hojas y pétalos en pixeles. "X" color, "o" vena o sombra, "l" luz. */
const ARCE_G = ['.....X.....', '..X.XlX.X..', '..XXXlXXX..', 'X..XXlXX..X', 'XXXXXlXXXXX', '.XXlXlXlXX.', '..XXlllXX..', '.XXXXoXXXX.', '.X..XoX..X.', '.....o.....', '.....o.....'];
const ARCE_M = ['...X...', '.X.X.X.', '.XXlXX.', 'XXXlXXX', '.XXlXX.', '.X.o.X.', '...o...'];
const ARCE_C = ['..X..', 'X.X.X', '.XlX.', 'XXoXX', '..o..'];
const GINKGO = ['.XXX.XXX.', 'XXlXXXlXX', 'XXXlXlXXX', '.XXXlXXX.', '..XXlXX..', '...XoX...', '....o....', '....o....', '...o.....'];
const PETALO_G = ['.XX.', 'XllX', 'XlXX', '.XX.', '..o.'];
const PETALO_C = ['XX.', 'XlX', '.X.'];

const gira = (m: string[]) => [...m[0]!].map((_, i) => m.map((f) => f[i]).reverse().join(''));
const espejo = (m: string[]) => m.map((f) => [...f].reverse().join(''));
/** Vista de canto: se queda con la mitad de las columnas, como si la hoja diera la vuelta. */
const canto = (m: string[]) => m.map((f) => [...f].filter((_, i) => i % 2 === (f.length >> 1) % 2).join(''));
const vuelta = (m: string[]) => { const g = gira(m); return [m, canto(m), espejo(m), canto(g), g, canto(g), espejo(g), canto(m)]; };

export const HOJAS = [ARCE_G, ARCE_M, ARCE_C, GINKGO, ARCE_M, ARCE_C].map(vuelta);
export const PETALOS = [PETALO_G, PETALO_C, PETALO_C].map(vuelta);
export const TONOS: Record<string, [string, string, string]> = {
  rojo: ['#d4452c', '#8f2718', '#f0785a'], naranja: ['#e87a2c', '#a8481a', '#ffab5e'], oro: ['#efb23a', '#b57a1c', '#ffdc7d'],
  rosa: ['#f4b4c8', '#d98aa5', '#ffe0e9'], rosaFuerte: ['#eb9ab4', '#c96f8d', '#fbd0dc'],
};
