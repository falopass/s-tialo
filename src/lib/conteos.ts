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

/** Un rubro (o '*') en una lista corta de lugares: comunas vecinas o de una región. */
export const conteosEn = (db: D1Database, rubro: string, lugares: string[]) =>
  db
    .prepare(`${SELECT} WHERE rubro = ?1 AND lugar IN (${lugares.map((_, i) => `?${i + 2}`).join(",")}) LIMIT ${lugares.length}`)
    .bind(rubro, ...lugares);
