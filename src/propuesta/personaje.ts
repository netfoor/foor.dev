/** Personajes en pixeles. Cada letra es un color; el punto, transparente. */
export type Estacion = 'primavera' | 'verano' | 'otono' | 'invierno';
export type Pose = 'pasoA' | 'pasoB' | 'parado' | 'duerme' | 'salta';
export type Nombre = 'ajolote' | 'mikan';

const ROPA = { p: '#f7a8c0', Y: '#ffe07a', H: '#f2dc9a', h: '#d3b566', R: '#3f74d6', r: '#d4452c', W: '#ffffff', w: '#cfd9e8', K: '#2a1608' };
export const COLORES: Record<Nombre, Record<string, string>> = {
  mikan: { ...ROPA, O: '#4a2a12', B: '#f5a83a', L: '#ffd07a', D: '#d9822b', P: '#f2796b' },
  ajolote: { ...ROPA, O: '#6b2c3e', B: '#f7b9c4', L: '#ffdde1', D: '#e58f9f', P: '#f27d92', G: '#e2506e', g: '#b8324f', V: '#fff0ee', K: '#2b1118' },
};
const CABEZA: Record<Estacion, string[]> = {
  primavera: ['.......pp.......', '......pYYp......', '.......pp.......'],
  verano: ['................', '.....HHHHHH.....', '....HHHHHHHH....', '....rrrrrrrr....', '.HHhhhhhhhhhhHH.'],
  otono: ['......r.r.r.....', '......rrrrr.....', '........r.......'],
  invierno: ['.......WW.......', '......RRRR......', '.....RRRRRR.....', '....RRRRRRRR....', '....WwWwWwWw....'],
};

const MIKAN = [
  '................', '................', '................',
  '.....OOOOOO.....', '....OLLLLBBO....', '...OLLBBBBBBO...', '..OLBBBBBBBBBO..', '..OBBKBBBBKBBO..', '.OBBBKBBBBKBBBO.',
  '.OBPPBBKKBBPPBO.', '.OBBBBBBBBBBBBO.', '.OBBBBBBBBBBBDO.', '..ODDDDDDDDDDO..', '...OOOOOOOOOO...',
];
const AJOLOTE = [
  '....................', '....................', '....................',
  'G..G............G..G', '.g..G..........G..g.', '.GG.gOOOOOOOOOOg.GG.', 'G.gGOLLLLLLLBBBOGg.G', '.GGOLLBBBBBBBBBBOGG.',
  '..gOLBKBBBBBBKBBOg..', '.GGOBBKBBBBBBKBBOGG.', 'G.gOPPBKBBBBKBPPOg.G', '...OBBBBKKKKBBBBO...', '....ODDDDDDDDDDO....',
  '....OOBBBBBBBBOO....', '...OBOBVVVVVVBOBO...', '...OOOBVVVVVVBOOO...', '.....ODDDDDDDDO.....',
];
const PIES: Record<Nombre, Record<Pose, string>> = {
  mikan: { pasoA: '....OO..........', pasoB: '..........OO....', parado: '....OO....OO....', duerme: '................', salta: '...OO......OO...' },
  ajolote: { pasoA: '.....OOO............', pasoB: '............OOO.....', parado: '.....OOO....OOO.....', duerme: '......OOOOOOOO......', salta: '....OO........OO....' },
};

export function dibujo(quien: Nombre, estacion: Estacion, pose: Pose, parpadea = false): string[] {
  const mikan = quien === 'mikan';
  const f = [...(mikan ? MIKAN : AJOLOTE), PIES[quien][pose]];
  const [dx, dy] = mikan ? [0, 0] : [2, 2];
  CABEZA[estacion].forEach((fila, j) => {
    f[j + dy] = [...f[j + dy]!].map((c, i) => { const k = fila[i - dx]; return k && k !== '.' ? k : c; }).join('');
  });
  const ojos = mikan ? 7 : 8;
  if (parpadea || pose === 'duerme') { f[ojos] = f[ojos]!.replaceAll('K', 'B'); f[ojos + 1] = mikan ? '.OBBKKBBBBKKBBO.' : '.GGOBKKBBBBBBKKBOGG.'; }
  if (estacion === 'invierno') {
    if (mikan) { f[10] = '.ORRRRRRRRRRRRO.'; f[11] = '.ORwRRRRRRRwRRO.'; f[12] = '..ODDDDDDDRRDO..'; f[13] = '...OOOOOOORRO...'; }
    else { f[12] = '....ORRRRRRRRRRO....'; f[13] = '....OORwRRRRwROO....'; f[14] = '...OBOBVVVVRRBOBO...'; f[15] = '...OOOBVVVVRwBOOO...'; }
  }
  return f;
}
