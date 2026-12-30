/**
 * Cantidades ya sumadas (tabla `conteos`). `lugar` es 'cl', 'r7' (región) o el código de la comuna;
 * `rubro` '*' suma todos. Ordenan así: dígitos (comunas) < 'a' < 'cl' < 'r…' (regiones).
 */
export interface Conteo {
  rubro: string;
  lugar: string;
  n: number;
  completas: number;
}

const SELECT = "SELECT rubro, lugar, n, completas FROM conteos";

/** Todos los rubros (y el total '*') de un lugar. */
export const conteosDeLugar = (db: D1Database, lugar: string) => db.prepare(`${SELECT} WHERE lugar = ?1 LIMIT 100`).bind(lugar);

/** Las regiones con su total. */
export const conteosDeRegiones = (db: D1Database) => db.prepare(`${SELECT} WHERE rubro = '*' AND lugar >= 'r' AND lugar < 's' LIMIT 20`);

/** Las comunas con al menos un negocio. */
export const conteosDeComunas = (db: D1Database) => db.prepare(`${SELECT} WHERE rubro = '*' AND lugar < 'a' LIMIT 400`);

/** Las comunas que tienen un rubro, más el total del país. */
export const conteosDeRubro = (db: D1Database, rubro: string) =>
  db.prepare(`${SELECT} WHERE rubro = ?1 AND (lugar < 'a' OR lugar = 'cl') LIMIT 400`).bind(rubro);

/** Las comunas y las regiones con su total, en una sola consulta. */
export const conteosDeZonas = (db: D1Database) =>
  db.prepare(`${SELECT} WHERE rubro = '*' AND (lugar < 'a' OR (lugar >= 'r' AND lugar < 's')) LIMIT 420`);

/** Las comunas del rubro con más fichas completas en todo Chile: con él abre el letrero de la portada. */
export const conteosDelRubroInicial = (db: D1Database) =>
  db.prepare(
    `${SELECT} WHERE rubro = (SELECT rubro FROM conteos WHERE lugar = 'cl' AND rubro <> '*' ORDER BY completas DESC, n DESC LIMIT 1) ` +
      "AND lugar < 'a' LIMIT 400",
  );

/**
 * Las comunas que bastan para llenar una lista sin leer todo el rubro o la región: las de más fichas
 * completas, hasta `max`. `soloCompletas` dice si con ellas se juntan `meta` completas.
 */
export function comunasConMas(conteos: Conteo[], max: number, meta: number) {
  const cuts: string[] = [];
  let completas = 0;
  for (const c of conteos.filter((c) => c.lugar < "a").sort((a, b) => b.completas - a.completas || b.n - a.n)) {
    if (cuts.length === max || completas >= meta) break;
    cuts.push(c.lugar);
    completas += c.completas;
  }
  return { cuts, soloCompletas: completas >= meta };
}

/** Desde cuántos negocios un rubro tiene página propia en una región. */
export const MIN_RUBRO_REGION = 4;

/** Una combinación de rubro y comuna se indexa con tres negocios, o con dos si uno está completo. */
export const seIndexa = (c: Conteo) => c.n >= 3 || (c.n === 2 && c.completas >= 1);

/** Un rubro (o '*') en una lista corta de lugares: comunas vecinas o de una región. */
export const conteosEn = (db: D1Database, rubro: string, lugares: string[]) =>
  db
    .prepare(`${SELECT} WHERE rubro = ?1 AND lugar IN (${lugares.map((_, i) => `?${i + 2}`).join(",")}) LIMIT ${lugares.length}`)
    .bind(rubro, ...lugares);
