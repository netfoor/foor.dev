import { createHash } from 'node:crypto';

/** Junta todos los textos en español de una ficha, en orden. */
function espanol(v: unknown): string[] {
  if (Array.isArray(v)) return v.flatMap(espanol);
  if (!v || typeof v !== 'object') return [];
  const o = v as Record<string, unknown>;
  if (typeof o.es === 'string' && 'en' in o && 'ja' in o) return [o.es.trim()];
  return Object.values(o).flatMap(espanol);
}

/** Huella corta del español. Si cambia y no se vuelve a sellar, en y ja pueden estar atrasados. */
export const sello = (ficha: unknown) => createHash('sha256').update(espanol(ficha).join('\n')).digest('hex').slice(0, 12);
