import type { APIRoute } from "astro";
import { regionesIndice, rubrosIndice } from "../../lib/indice.ts";
import { CACHE_TEXTO } from "../../lib/textos.ts";

/** La tabla del índice para descargar: una fila por región. */
export const GET: APIRoute = () => {
  const cabeza = ["region", "poblacion_censo_2024", "registros", "registros_por_100_mil_hab", "registros_osm", "osm_con_web", "osm_con_telefono", "osm_con_horario", ...rubrosIndice.map((r) => r.rubro.slug)];
  const filas = regionesIndice.map((r) => [r.region.nombre, r.poblacion, r.total, r.tasa.toFixed(1), r.abierto, r.web, r.telefono, r.horario, ...rubrosIndice.map((x) => r.rubros[x.i] ?? 0)]);
  return new Response(`\uFEFF${[cabeza, ...filas].map((f) => f.join(",")).join("\r\n")}\r\n`, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": 'attachment; filename="indice-servicios-pyme-chile-2027.csv"',
      "cache-control": CACHE_TEXTO,
      link: '<https://opendatacommons.org/licenses/odbl/1-0/>; rel="license", <https://sitiazo.cl/guias/indice-servicios-pyme-chile-2027/>; rel="describedby"',
      "x-robots-tag": "noindex",
    },
  });
};
