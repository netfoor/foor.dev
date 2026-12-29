/** Personaje propio: una mandarina (mikan) con brote. Cada letra es un color; el punto, transparente. */
export type Estacion = 'primavera' | 'verano' | 'otono' | 'invierno';
export type Pose = 'pasoA' | 'pasoB' | 'parado' | 'duerme' | 'salta';

export const COLORES: Record<string, string> = {
  O: '#4a2a12', B: '#f5a83a', L: '#ffd07a', D: '#d9822b', K: '#2a1608', P: '#f2796b', G: '#5fae57', g: '#357a3b',
  p: '#f7a8c0', Y: '#ffe07a', H: '#f2dc9a', h: '#d3b566', R: '#3f74d6', r: '#d4452c', W: '#ffffff', w: '#cfd9e8',
};
const CUERPO = [
  '.....OOOOOO.....', '....OLLLLBBO....', '...OLLBBBBBBO...', '..OLBBBBBBBBBO..', '..OBBKBBBBKBBO..', '.OBBBKBBBBKBBBO.',
  '.OBPPBBKKBBPPBO.', '.OBBBBBBBBBBBBO.', '.OBBBBBBBBBBBDO.', '..ODDDDDDDDDDO..', '...OOOOOOOOOO...',
];
const CABEZA: Record<Estacion, string[]> = {
  primavera: ['.......pp.......', '......pYYp......', '.......pp.......'],
  verano: ['................', '.....HHHHHH.....', '....HHHHHHHH....', '....rrrrrrrr....', '.HHhhhhhhhhhhHH.'],
  otono: ['......r.r.r.....', '......rrrrr.....', '........r.......'],
  invierno: ['.......WW.......', '......RRRR......', '.....RRRRRR.....', '....RRRRRRRR....', '....WwWwWwWw....'],
};
const PIES: Record<Pose, string> = {
  pasoA: '....OO..........', pasoB: '..........OO....', parado: '....OO....OO....', duerme: '................', salta: '...OO......OO...',
};

export function dibujo(estacion: Estacion, pose: Pose, parpadea = false): string[] {
  const f = ['................', '................', '................', ...CUERPO, PIES[pose], '................'];
  CABEZA[estacion].forEach((x, i) => { f[i] = [...x].map((c, j) => (c === '.' ? f[i]![j] : c)).join(''); });
  if (parpadea || pose === 'duerme') { f[7] = f[7]!.replaceAll('K', 'B'); f[8] = '.OBBKKBBBBKKBBO.'; }
  if (estacion === 'invierno') { f[10] = '.ORRRRRRRRRRRRO.'; f[11] = '.ORwRRRRRRRwRRO.'; f[12] = '..ODDDDDDDRRDO..'; f[13] = '...OOOOOOORRO...'; }
  return f;
}

/** Mascota de la oficina, solo para comparar. */
const OFICINA = [
  '....AA..AA..........', '....AcA.AA..........', '.....aAAa...........', '.......O............', '...OOOOOOOOOOOO.....', '..OllllllllllllO....',
  '..OlbbbbbbbbbbbO....', '..ObbbKKbbKKbbbO....', '..ObbbKKbbKKbbbO....', 'OOObbbbbbbbbbbbOOO..', 'bbOPPbbbbbbbbPPObb..', 'bbObbbbbbbbbbbdObb..',
  'OOObbbbbbbbbbbdOOO..', '..OddddddddddddO....', '...OOOOOOOOOOOO.....',
];
Object.assign(COLORES, { b: '#e07b53', l: '#f4a37c', d: '#b5573a', A: '#6bbf59', a: '#3f8a3a', c: '#a8e08f' });
const PATAS: Record<Pose, string> = {
  pasoA: '...OO.dd..OO.dd.....', pasoB: '...dd.OO..dd.OO.....', parado: '...OO.OO..OO.OO.....', duerme: '....................', salta: '...OO.OO..OO.OO.....',
};
export const dibujoOficina = (pose: Pose, parpadea = false) =>
  [...OFICINA.map((x, i) => (parpadea || pose === 'duerme' ? (i === 7 ? x.replaceAll('K', 'b') : x) : x)), PATAS[pose]];
