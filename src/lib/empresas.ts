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
  web: string | null;
  instagram: string | null;
}

export interface Empresa extends Resumen {
  region: number;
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

const RESUMEN = "slug, nombre, rubro, cut, detalle, direccion, telefono, whatsapp, web, instagram";
const FICHA = `${RESUMEN}, region, facebook, horario, lat, lon, tiene_demo, demo_slug, fuente_tipo, fuente_url, verificado_el, completa`;
const ACTIVA = "estado = 'activa'";

const salto = (pagina: number) => (pagina - 1) * POR_PAGINA;
const marcas = (n: number, desde: number) => Array.from({ length: n }, (_, i) => `?${desde + i}`).join(",");

export const ficha = (db: D1Database, slug: string) =>
  db.prepare(`SELECT ${FICHA} FROM empresas WHERE slug = ?1 AND ${ACTIVA} LIMIT 1`).bind(slug);

export const idPorSlug = (db: D1Database, slug: string) =>
  db.prepare(`SELECT id FROM empresas WHERE slug = ?1 AND ${ACTIVA} LIMIT 1`).bind(slug);

export const delRubroEnComuna = (db: D1Database, rubro: string, cut: string, pagina: number) =>
  db
    .prepare(`SELECT ${RESUMEN} FROM empresas WHERE rubro = ?1 AND cut = ?2 AND ${ACTIVA} ORDER BY completa DESC, nombre LIMIT ?3 OFFSET ?4`)
    .bind(rubro, cut, POR_PAGINA, salto(pagina));

export const deComuna = (db: D1Database, cut: string, pagina: number) =>
  db
    .prepare(`SELECT ${RESUMEN} FROM empresas WHERE cut = ?1 AND ${ACTIVA} ORDER BY cut, rubro LIMIT ?2 OFFSET ?3`)
    .bind(cut, POR_PAGINA, salto(pagina));

/**
 * Las primeras de un rubro, o de todos con `rubro` nulo, en unas pocas comunas elegidas desde `conteos`:
 * completas primero y después por nombre. `cuts` no puede venir vacío.
 */
export const destacadas = (db: D1Database, rubro: string | null, cuts: string[], soloCompletas: boolean, limite: number) =>
  db
    .prepare(
      `SELECT ${RESUMEN} FROM empresas WHERE ${rubro ? "rubro = ?1 AND " : ""}cut IN (${marcas(cuts.length, rubro ? 2 : 1)}) ` +
        `${soloCompletas ? "AND completa = 1 " : ""}AND ${ACTIVA} ORDER BY completa DESC, nombre LIMIT ${limite}`,
    )
    .bind(...(rubro ? [rubro, ...cuts] : cuts));

/**
 * Mismo rubro, para la ficha: una consulta para la comuna (7, porque ella misma puede salir) y otra para las
 * vecinas, que lee a lo más 6 filas de cada una por el índice. D1 admite 5 SELECT por UNION: van en grupos de 4.
 */
export function cercanas(db: D1Database, rubro: string, cut: string, vecinas: string[]) {
  const enComuna = (columnas: string, marca: number, limite: number) =>
    `SELECT ${columnas} FROM empresas WHERE rubro = ?1 AND cut = ?${marca} AND ${ACTIVA} ORDER BY completa DESC, nombre LIMIT ${limite}`;
  const propia = db.prepare(enComuna(RESUMEN, 2, 7)).bind(rubro, cut);
  if (!vecinas.length) return [propia];
  const ramas = vecinas.map((_, i) => `SELECT * FROM (${enComuna(`${RESUMEN}, completa`, i + 2, 6)})`);
  const grupos: string[] = [];
  for (let i = 0; i < ramas.length; i += 4) grupos.push(`SELECT * FROM (${ramas.slice(i, i + 4).join(" UNION ALL ")})`);
  const alrededor = db
    .prepare(`SELECT * FROM (${grupos.join(" UNION ALL ")}) ORDER BY completa DESC, nombre LIMIT 6`)
    .bind(rubro, ...vecinas);
  return [propia, alrededor];
}

/** Orden de /top/: ficha completa primero y después alfabético. */
export const enOrden = (db: D1Database, rubro: string, cut: string) =>
  db.prepare(`SELECT ${RESUMEN} FROM empresas WHERE rubro = ?1 AND cut = ?2 AND ${ACTIVA} ORDER BY completa DESC, nombre LIMIT 50`).bind(rubro, cut);

/** Para el sitemap: solo las fichas que se indexan. */
export const completas = (db: D1Database, parte: number, porParte: number) =>
  db
    .prepare(`SELECT slug, verificado_el FROM empresas WHERE completa = 1 AND ${ACTIVA} ORDER BY id LIMIT ?1 OFFSET ?2`)
    .bind(porParte, (parte - 1) * porParte);

/**
 * Consulta FTS5 con prefijos. Cada palabra va entre comillas: nada de lo escrito se lee como sintaxis.
 * Las palabras de una letra se descartan (no están en el índice de prefijos); sin ninguna otra, no se busca.
 */
export function consultaFts(q: string): string | null {
  const palabras = (q.normalize("NFC").match(/[\p{L}\p{N}]+/gu) ?? []).filter((p) => p.length > 1).slice(0, 6);
  if (!palabras.length) return null;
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
