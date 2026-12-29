import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import type { SchemaContext } from 'astro:content';

/** Todo texto va en los tres idiomas: si falta uno, el sitio no se construye. */
const texto = z.strictObject({ es: z.string().trim().min(1), en: z.string().trim().min(1), ja: z.string().trim().min(1) });
const fecha = z.string().regex(/^\d{4}(-\d{2}(-\d{2})?)?$/, 'Usa AAAA, AAAA-MM o AAAA-MM-DD');

const base = ({ image }: SchemaContext) => {
  const foto = z.strictObject({ archivo: image(), alt: texto });
  const video = z.discriminatedUnion('tipo', [
    z.strictObject({ tipo: z.literal('youtube'), id: z.string().regex(/^[\w-]{11}$/), titulo: texto, portada: image() }),
    // Video propio: el archivo vive en S3 y su ficha en src/contenido/videos.json.
    z.strictObject({ tipo: z.literal('propio'), id: z.string(), titulo: texto, portada: image(), creditos: z.string().optional() }),
  ]);
  return {
    fecha,
    destacado: z.boolean().default(false),
    /** Orden en portada y listas: primero el menor. */
    orden: z.number().int().default(100),
    titulo: texto,
    resumen: texto,
    /** Párrafos separados por una línea en blanco. */
    cuerpo: texto,
    foto,
    galeria: z.array(foto).default([]),
    videos: z.array(video).default([]),
    enlaces: z.array(z.strictObject({ url: z.url(), texto })).default([]),
    /** Huella del español al que corresponden en y ja. La pone `npm run sellar`. */
    sello: z.string(),
  };
};

const logros = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/contenido/logros' }),
  schema: (c) => z.strictObject({ ...base(c), otorga: texto }),
});

const proyectos = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/contenido/proyectos' }),
  schema: (c) => z.strictObject({
    ...base(c),
    estado: z.enum(['en-desarrollo', 'prototipo', 'terminado']),
    papel: texto,
    tecnologias: z.array(z.string()).min(1),
  }),
});

const trayectoria = defineCollection({
  loader: glob({ pattern: 'trayectoria.yaml', base: './src/contenido' }),
  schema: ({ image }) => z.strictObject({
    sello: z.string(),
    entradas: z.array(z.strictObject({
      tipo: z.enum(['experiencia', 'formacion', 'comunidad', 'curso']),
      inicio: fecha,
      /** `null` si sigue en curso; se omite si fue un solo momento. */
      fin: fecha.nullish(),
      titulo: texto,
      lugar: texto,
      detalle: texto.optional(),
      /** Escudo de la institución o insignia del curso. Sin él sale un ícono. */
      escudo: image().optional(),
      /** Comprobante público, por ejemplo Credly. */
      url: z.url().optional(),
    })),
  }),
});

const perfil = defineCollection({
  loader: glob({ pattern: 'perfil.yaml', base: './src/contenido' }),
  schema: ({ image }) => z.strictObject({
    sello: z.string(),
    nombre: texto,
    papel: texto,
    frase: texto,
    biografia: texto,
    descripcion: texto,
    foto: image(),
    correo: z.email(),
    redes: z.array(z.strictObject({ nombre: z.string(), url: z.url() })),
    /** Lo más importante, junto a la biografía de la portada. Íconos de src/componentes/Icono.astro. */
    claves: z.array(z.strictObject({ icono: z.string(), titulo: texto, texto })),
    habilidades: z.array(z.strictObject({ grupo: texto, lista: z.array(z.string()) })),
    idiomas: z.array(z.strictObject({ idioma: texto, nivel: texto })),
  }),
});

const galeria = defineCollection({
  loader: glob({ pattern: 'galeria.yaml', base: './src/contenido' }),
  schema: ({ image }) => z.strictObject({
    sello: z.string(),
    grupos: z.array(z.strictObject({ titulo: texto, fotos: z.array(z.strictObject({ archivo: image(), pie: texto })).min(1) })),
  }),
});

export const collections = { galeria, logros, proyectos, trayectoria, perfil };
