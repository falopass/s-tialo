/** Catálogo de demos publicados. Las del sitio anterior viven en R2; las nuevas, en src/pages/demos/<slug>/. */
import datos from "../../data/demos.json";

export interface Demo {
  slug: string;
  nombre: string;
  rubro: string;
  ciudad: string;
  familia: string;
  /** Fecha de creación (ISO o AAAA-MM-DD), para ordenar por más nuevos. */
  creado: string;
  /** Hecha en este sitio: la sirve Astro y no R2, aunque ahí quede una versión anterior. */
  nueva?: boolean;
}

export const demos: Demo[] = datos.demos;
export const familias = datos.familias
  .map((titulo) => ({ titulo, demos: demos.filter((d) => d.familia === titulo) }))
  .filter((f) => f.demos.length > 0);

/** Las que sirve Astro. */
export const DEMOS_NUEVAS = new Set(demos.filter((d) => d.nueva).map((d) => d.slug));

/** Sin indexar: su negocio tiene sitio propio o pidió salir. No van en el sitemap. */
export const DEMOS_NOINDEX = new Set(["rancho-itahue", "zerok", "hasbu-motos"]);
