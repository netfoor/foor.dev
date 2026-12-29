/** El ajolote en pixeles. Cada letra es un color; el punto, transparente. */
export type Estacion = 'primavera' | 'verano' | 'otono' | 'invierno';
export type Pose = 'pasoA' | 'pasoB' | 'parado' | 'duerme' | 'salta';

export const COLORES: Record<string, string> = {
  O: '#6b2c3e', B: '#f9c6cf', L: '#ffe3e6', D: '#e99cab', P: '#f58ea0', G: '#e2506e', g: '#b8324f', V: '#fff0ee', K: '#1c0d12',
  p: '#f7a8c0', Y: '#ffe07a', H: '#f2dc9a', h: '#d3b566', R: '#3f74d6', r: '#d4452c', W: '#ffffff', w: '#cfd9e8',
};
/** Lo que lleva en la cabeza y la fila donde empieza. */
const CABEZA: Record<Estacion, [number, string[]]> = {
  primavera: [2, ['.............pp.........', '............pYYp........', '.............pp.........']],
  verano: [0, ['.........HHHHHH.........', '........HHHHHHHH........', '........rrrrrrrr........', '.....HHhhhhhhhhhhHH.....']],
  otono: [1, ['..........r.r.r.........', '..........rrrrr.........', '............r...........']],
  invierno: [0, ['...........WW...........', '..........RRRR..........', '.........RRRRRR.........', '........RRRRRRRR........', '.......WwWwWwWwWw.......']],
};
const AJOLOTE = [
  '........................', '........................', '........................',
  '........OOOOOOOO........', '.G..G.OOLLLLLLBBOO.G..G.', '..G.gOLLLLBBBBBBBBOg.G..', '.GGgOLLBBBBBBBBBBBBOgGG.',
  'G..gOLBKKBBBBBBKKBBOg..G', '.GggOBBKKBBBBBBKKBBOggG.', 'G.GgOBBKKBBBBBBKKBBOgG.G', '...gOBBBBBBBBBBBBBBOg...',
  '.GG.OPPBKBBKKBBKBPPO.GG.', 'G..GOPPBBKKBBKKBBPPOG..G', '.....ODBBBBBBBBBBDO.....', '......OODDDDDDDDOO......',
  '......OBOVVVVVVOBO......', '......OOBVVVVVVBOO......', '.......ODDDDDDDDO.......',
];
const PIES: Record<Pose, string> = {
  pasoA: '........OOO.............', pasoB: '.............OOO........', parado: '........OOO..OOO........', duerme: '........OOOOOOOO........', salta: '.......OO......OO.......',
};

export function dibujo(estacion: Estacion, pose: Pose, parpadea = false): string[] {
  const f = [...AJOLOTE, PIES[pose]];
  const [desde, gorro] = CABEZA[estacion];
  gorro.forEach((fila, j) => { f[j + desde] = [...f[j + desde]!].map((c, i) => (fila[i] === '.' ? c : fila[i])).join(''); });
  if (parpadea || pose === 'duerme') {
    f[7] = f[7]!.replaceAll('K', 'B'); f[8] = f[8]!.replaceAll('K', 'B'); f[9] = 'G.GgOBKKKBBBBBBKKKBOgG.G';
  }
  if (estacion === 'invierno') {
    f[14] = '......ORRRRRRRRRRO......'; f[15] = '......OORwRRRRwROO......'; f[16] = '......OOBVVVVRRBOO......'; f[17] = '.......ODDDDDRwDO.......';
  }
  return f;
}
