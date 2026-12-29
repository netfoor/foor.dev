import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import { IDIOMAS } from './idiomas.ts';

export type Ficha = CollectionEntry<'logros'> | CollectionEntry<'proyectos'>;

const porOrden = (a: Ficha, b: Ficha) => a.data.orden - b.data.orden || b.data.fecha.localeCompare(a.data.fecha);

export const logros = async () => (await getCollection('logros')).sort(porOrden);
export const proyectos = async () => (await getCollection('proyectos')).sort(porOrden);
export const perfil = async () => (await getEntry('perfil', 'perfil'))!.data;
export const trayectoria = async () => (await getEntry('trayectoria', 'trayectoria'))!.data.entradas;
export const galeria = async () => (await getEntry('galeria', 'galeria'))!.data.grupos;

export const parrafos = (t: string) => t.trim().split(/\n\s*\n/).map((p) => p.replace(/\s*\n\s*/g, ' ').trim());

/** Una página por ficha e idioma. */
export const rutasDeFichas = <T extends Ficha>(fichas: T[]) =>
  IDIOMAS.flatMap((idioma) => fichas.map((ficha) => ({ params: { idioma, id: ficha.id }, props: { idioma, ficha } })));
