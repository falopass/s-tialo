/** Catálogo de demos publicados. Las demos viven en R2; aquí solo su nombre, rubro y ciudad. */
import datos from "../../data/demos.json";

export interface Demo {
  slug: string;
  nombre: string;
  rubro: string;
  ciudad: string;
  familia: string;
  /** Fecha de creación (ISO o AAAA-MM-DD), para ordenar por más nuevos. */
  creado: string;
}

export const demos: Demo[] = datos.demos;
export const familias = datos.familias
  .map((titulo) => ({ titulo, demos: demos.filter((d) => d.familia === titulo) }))
  .filter((f) => f.demos.length > 0);

/** Sin indexar: su negocio tiene sitio propio o pidió salir. No van en el sitemap. */
export const DEMOS_NOINDEX = new Set(["rancho-itahue", "zerok", "hasbu-motos"]);
