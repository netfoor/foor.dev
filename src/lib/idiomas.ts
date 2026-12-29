export const IDIOMAS = ['es', 'en', 'ja'] as const;
export type Idioma = (typeof IDIOMAS)[number];
export type Texto = Record<Idioma, string>;

export const CODIGO: Texto = { es: 'ES', en: 'EN', ja: '日本語' };
export const NOMBRE_IDIOMA: Texto = { es: 'Español', en: 'English', ja: '日本語' };
const LOCAL: Texto = { es: 'es-MX', en: 'en-US', ja: 'ja-JP' };

export const rutasPorIdioma = () => IDIOMAS.map((idioma) => ({ params: { idioma }, props: { idioma } }));

/** "2026-08-12" → "agosto de 2026" / "August 2026" / "2026年8月". Con solo el año, el año. */
export function fechaLarga(fecha: string, idioma: Idioma): string {
  const [a, m] = fecha.split('-').map(Number);
  if (!m) return idioma === 'ja' ? `${a}年` : String(a);
  return new Intl.DateTimeFormat(LOCAL[idioma], { year: 'numeric', month: 'long', timeZone: 'UTC' }).format(Date.UTC(a!, m - 1, 1));
}

const INTERFAZ = {
  saltar: { es: 'Saltar al contenido', en: 'Skip to content', ja: '本文へ移動' },
  inicio: { es: 'Inicio', en: 'Home', ja: 'ホーム' },
  sobreMi: { es: 'Sobre mí', en: 'About', ja: '自己紹介' },
  proyectos: { es: 'Proyectos', en: 'Projects', ja: 'プロジェクト' },
  logros: { es: 'Logros', en: 'Achievements', ja: '受賞・実績' },
  contacto: { es: 'Contacto', en: 'Contact', ja: 'お問い合わせ' },
  menu: { es: 'Secciones', en: 'Sections', ja: 'メニュー' },
  idioma: { es: 'Idioma', en: 'Language', ja: '言語' },
  verProyectos: { es: 'Ver todos los proyectos', en: 'See all projects', ja: 'すべてのプロジェクト' },
  verLogros: { es: 'Ver todos los logros', en: 'See all achievements', ja: 'すべての受賞・実績' },
  verMas: { es: 'Más sobre mí', en: 'More about me', ja: '詳しい自己紹介' },
  escribir: { es: 'Escríbeme', en: 'Email me', ja: 'メールを送る' },
  videos: { es: 'Videos', en: 'Videos', ja: '動画' },
  fotos: { es: 'Fotos', en: 'Photos', ja: '写真' },
  anterior: { es: 'Anterior', en: 'Previous', ja: '前へ' },
  siguiente: { es: 'Siguiente', en: 'Next', ja: '次へ' },
  cerrar: { es: 'Cerrar', en: 'Close', ja: '閉じる' },
  enlaces: { es: 'Enlaces', en: 'Links', ja: 'リンク' },
  reproducir: { es: 'Reproducir', en: 'Play', ja: '再生' },
  avisoYoutube: { es: 'Se carga desde YouTube al reproducirlo.', en: 'Loads from YouTube when you play it.', ja: '再生するとYouTubeから読み込まれます。' },
  creditos: { es: 'Créditos', en: 'Credits', ja: 'クレジット' },
  papel: { es: 'Mi papel', en: 'My role', ja: '担当' },
  tecnologias: { es: 'Tecnologías', en: 'Technologies', ja: '使用技術' },
  estado: { es: 'Estado', en: 'Status', ja: '状況' },
  fecha: { es: 'Fecha', en: 'Date', ja: '時期' },
  otorga: { es: 'Otorga', en: 'Awarded by', ja: '授与' },
  experiencia: { es: 'Experiencia', en: 'Experience', ja: '経験' },
  formacion: { es: 'Formación', en: 'Education', ja: '学歴' },
  comunidad: { es: 'Comunidad', en: 'Community', ja: 'コミュニティ活動' },
  curso: { es: 'Credenciales', en: 'Credentials', ja: '修了証' },
  comprobar: { es: 'Ver comprobante', en: 'Verify', ja: '証明を見る' },
  habilidades: { es: 'Herramientas', en: 'Tools', ja: '使用技術' },
  idiomas: { es: 'Idiomas', en: 'Languages', ja: '語学' },
  actualidad: { es: 'actualidad', en: 'present', ja: '現在' },
  'en-desarrollo': { es: 'En desarrollo', en: 'In development', ja: '開発中' },
  prototipo: { es: 'Prototipo', en: 'Prototype', ja: 'プロトタイプ' },
  terminado: { es: 'Terminado', en: 'Completed', ja: '完了' },
  sitio: { es: 'Sitio', en: 'Site', ja: 'サイト' },
  oscuro: { es: 'Modo oscuro', en: 'Dark mode', ja: 'ダークモード' },
  pausar: { es: 'Pausar la animación', en: 'Pause animation', ja: 'アニメーションを止める' },
  codigo: { es: 'Código de este sitio', en: 'Source code of this site', ja: 'このサイトのソースコード' },
} satisfies Record<string, Texto>;

export type Clave = keyof typeof INTERFAZ;
export const traductor = (idioma: Idioma) => (clave: Clave) => INTERFAZ[clave][idioma];

export function periodo(inicio: string, fin: string | null | undefined, idioma: Idioma): string {
  const de = fechaLarga(inicio, idioma);
  if (fin === undefined) return de;
  return `${de} – ${fin === null ? INTERFAZ.actualidad[idioma] : fechaLarga(fin, idioma)}`;
}
