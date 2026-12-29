import { globSync } from 'node:fs';
import { join } from 'node:path';

export const RAIZ = join(import.meta.dirname, '..');
export const fichas = () => globSync('src/contenido/**/*.yaml', { cwd: RAIZ }).sort().map((r) => join(RAIZ, r));
