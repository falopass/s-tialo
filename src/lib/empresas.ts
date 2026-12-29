/**
 * Todas las consultas a D1. Reciben la base para servir a las páginas y al Worker.
 * Índices: empresas_rubro (rubro, cut, completa DESC, nombre) y empresas_lugar (cut, rubro).
 */
export interface Resumen {
  slug: string;
  nombre: string;
  rubro: string;
  cut: string;
  detalle: string | null;
  direccion: string | null;
  telefono: string | null;
  whatsapp: string | null;
}

export interface Empresa extends Resumen {
  region: number;
  web: string | null;
  instagram: string | null;
  facebook: string | null;
  horario: string | null;
  lat: number | null;
  lon: number | null;
  tiene_demo: number;
  demo_slug: string | null;
  fuente_tipo: string;
  fuente_url: string | null;
  verificado_el: string;
  completa: number;
}

export const POR_PAGINA = 24;

const RESUMEN = "slug, nombre, rubro, cut, detalle, direccion, telefono, whatsapp";
const FICHA = `${RESUMEN}, region, web, instagram, facebook, horario, lat, lon, tiene_demo, demo_slug, fuente_tipo, fuente_url, verificado_el, completa`;
const ACTIVA = "estado = 'activa'";

const salto = (pagina: number) => (pagina - 1) * POR_PAGINA;
const marcas = (n: number, desde: number) => Array.from({ length: n }, (_, i) => `?${desde + i}`).join(",");

export const ficha = (db: D1Database, slug: string) =>
  db.prepare(`SELECT ${FICHA} FROM empresas WHERE slug = ?1 AND ${ACTIVA} LIMIT 1`).bind(slug);

export const idPorSlug = (db: D1Database, slug: string) =>
  db.prepare(`SELECT id FROM empresas WHERE slug = ?1 AND ${ACTIVA} LIMIT 1`).bind(slug);

export const delRubro = (db: D1Database, rubro: string, pagina: number) =>
  db
    .prepare(`SELECT ${RESUMEN} FROM empresas WHERE rubro = ?1 AND ${ACTIVA} ORDER BY cut, completa DESC, nombre LIMIT ?2 OFFSET ?3`)
    .bind(rubro, POR_PAGINA, salto(pagina));

export const delRubroEnComuna = (db: D1Database, rubro: string, cut: string, pagina: number) =>
  db
    .prepare(`SELECT ${RESUMEN} FROM empresas WHERE rubro = ?1 AND cut = ?2 AND ${ACTIVA} ORDER BY completa DESC, nombre LIMIT ?3 OFFSET ?4`)
    .bind(rubro, cut, POR_PAGINA, salto(pagina));

export const deComuna = (db: D1Database, cut: string, pagina: number) =>
  db
    .prepare(`SELECT ${RESUMEN} FROM empresas WHERE cut = ?1 AND ${ACTIVA} ORDER BY cut, rubro LIMIT ?2 OFFSET ?3`)
    .bind(cut, POR_PAGINA, salto(pagina));

/** El código de comuna empieza con el de su región, con dos cifras: el rango usa el índice. */
export const deRegion = (db: D1Database, region: number, pagina: number) =>
  db
    .prepare(`SELECT ${RESUMEN} FROM empresas WHERE cut >= ?1 AND cut < ?2 AND ${ACTIVA} ORDER BY cut, rubro LIMIT ?3 OFFSET ?4`)
    .bind(String(region).padStart(2, "0"), String(region + 1).padStart(2, "0"), POR_PAGINA, salto(pagina));

/** Mismo rubro: primero la comuna y luego sus vecinas. */
export const cercanas = (db: D1Database, rubro: string, cut: string, vecinas: string[], slug: string) => {
  const cuts = [cut, ...vecinas];
  return db
    .prepare(
      `SELECT ${RESUMEN} FROM empresas WHERE rubro = ?1 AND cut IN (${marcas(cuts.length, 3)}) AND slug <> ?2 AND ${ACTIVA} ` +
        `ORDER BY cut = ?3 DESC, completa DESC, nombre LIMIT 6`,
    )
    .bind(rubro, slug, ...cuts);
};

/** Orden de /top/: ficha completa primero y después alfabético. */
export const enOrden = (db: D1Database, rubro: string, cut: string | null) =>
  cut
    ? db.prepare(`SELECT ${RESUMEN} FROM empresas WHERE rubro = ?1 AND cut = ?2 AND ${ACTIVA} ORDER BY completa DESC, nombre LIMIT 50`).bind(rubro, cut)
    : db.prepare(`SELECT ${RESUMEN} FROM empresas WHERE rubro = ?1 AND ${ACTIVA} ORDER BY completa DESC, nombre LIMIT 50`).bind(rubro);

/** Para el sitemap: solo las fichas que se indexan. */
export const completas = (db: D1Database, parte: number, porParte: number) =>
  db
    .prepare(`SELECT slug, verificado_el FROM empresas WHERE completa = 1 AND ${ACTIVA} ORDER BY id LIMIT ?1 OFFSET ?2`)
    .bind(porParte, (parte - 1) * porParte);

/**
 * Consulta FTS5 con prefijos. Cada palabra va entre comillas: nada de lo escrito se lee como sintaxis.
 * Menos de dos letras: no se busca.
 */
export function consultaFts(q: string): string | null {
  const palabras = q.normalize("NFC").match(/[\p{L}\p{N}]+/gu)?.slice(0, 6) ?? [];
  if (palabras.join("").length < 2) return null;
  return palabras.map((p) => `"${p}"*`).join(" ");
}

export const buscar = (db: D1Database, fts: string, limite: number) =>
  db
    .prepare(
      `SELECT ${RESUMEN.split(", ").map((c) => `e.${c}`).join(", ")} FROM empresas_fts JOIN empresas e ON e.id = empresas_fts.rowid ` +
        `WHERE empresas_fts MATCH ?1 AND e.${ACTIVA} ORDER BY empresas_fts.rank LIMIT ?2`,
    )
    .bind(fts, limite);

/** Varias consultas en un solo viaje. null si D1 falla: la página responde 503, nunca vacía. */
export async function leer(db: D1Database, consultas: D1PreparedStatement[]): Promise<unknown[][] | null> {
  try {
    return (await db.batch(consultas)).map((r) => r.results);
  } catch (error) {
    console.error(JSON.stringify({ evento: "d1_fallo", tipo: error instanceof Error ? error.name : "desconocido" }));
    return null;
  }
}
