import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";
import {
  ACTIVACION_FORMATTED,
  COMPRA_BASICO_FORMATTED,
  CONTACT,
  EMAIL,
  LEGAL,
  MESES_PAGADOS_ANUAL,
  PAGO_CUOTAS,
  PLANS_ARRAY,
  PRECIOS_NOTA,
  RENOVACION_ANUAL_FORMATTED,
  SITE,
} from "../config.ts";
import { guias, rutaGuia } from "../contenido/guias.ts";
import { rubrosPublicados } from "../contenido/rubros.ts";
import { conteosDeComunas, conteosDeLugar, conteosDeRegiones, type Conteo } from "../lib/conteos.ts";
import { demos, familias } from "../lib/demos.ts";
import { leer } from "../lib/empresas.ts";
import { rubroPorSlug, rutaRubro } from "../lib/lugares.ts";
import { sinDatos } from "../lib/sitemap.ts";
import { CACHE_DIRECTORIO, negocios, numero, plural } from "../lib/textos.ts";

const PAGINAS: [string, string][] = [
  ["/", "Directorio: busca negocios por rubro y comuna"],
  ["/directorio/", "Todos los rubros y regiones"],
  ["/farmacias-de-turno/", "Farmacias de turno y de 24 horas de hoy, por comuna, con datos del Ministerio de Salud"],
  ["/publicar-empresa/", "Publicar, corregir o reclamar una ficha"],
  ["/diseno-web/", "Diseño web: qué hace Sitiazo y precio de entrada"],
  ["/planes/", "Planes y precios de las páginas web"],
  ["/como-funciona/", "El proceso, del demo gratis a la entrega"],
  ["/casos/", "Casos reales de webs publicadas"],
  ["/demos/", "Catálogo de demos hechas para negocios reales"],
  ["/paginas-web-para/", "Páginas web por rubro, con demos reales"],
  ["/preguntas-frecuentes/", "Dudas comunes sobre precio, hosting y plazos"],
  ["/blog/", "Notas sobre web y ventas para pymes"],
  ["/contacto/", "Cómo pedir tu demo por WhatsApp"],
];

export const GET: APIRoute = async () => {
  const datos = await leer(env.DB, [conteosDeLugar(env.DB, "cl"), conteosDeRegiones(env.DB), conteosDeComunas(env.DB)]);
  if (!datos) return sinDatos();
  const [pais, regiones, comunas] = datos as [Conteo[], Conteo[], Conteo[]];
  const total = pais.find((c) => c.rubro === "*")?.n ?? 0;
  const rubros = pais.flatMap((c) => {
    const rubro = rubroPorSlug.get(c.rubro);
    return rubro ? [{ rubro, n: c.n }] : [];
  });
  const enlace = (ruta: string, texto: string) => `- [${texto}](${SITE.url}${ruta})`;

  const texto = `# Sitiazo

> Directorio de empresas y servicios de Chile, comuna por comuna.

## Directorio

${negocios(total)} en ${plural(comunas.length, "comuna", "comunas")} de ${plural(regiones.length, "región", "regiones")}, en ${plural(rubros.length, "rubro", "rubros")}. Cada ficha dice de dónde salió y cuándo se leyó. No hay reseñas, notas ni rankings de calidad.

${rubros.sort((a, b) => b.n - a.n).map(({ rubro, n }) => enlace(rutaRubro(rubro), `${rubro.nombre}: ${numero(n)}`)).join("\n")}

## Estudio de diseño web

> ${SITE.description}

- Estudio de diseño web para pymes chilenas, desde ${LEGAL.city}, ${LEGAL.region}. Atendemos todo Chile de forma remota.
- El demo de tu web es gratis y se pide por WhatsApp antes de pagar.

## Planes

${PLANS_ARRAY.map((p) => `- **${p.name} (${p.priceFormatted} al mes, ${PRECIOS_NOTA}):** ${p.pages}, entrega en ${p.deliveryLabel}. Incluye: ${p.features.join(", ")}.`).join("\n")}

## Formas de pago

- Mensual: el precio de cada plan incluye hosting, dominio y ajustes de contenido. Activación de ${ACTIVACION_FORMATTED} al comenzar; el primer mes se paga al entregar la web. Sin permanencia (aviso de 30 días).
- Anual: 12 meses por el precio de ${MESES_PAGADOS_ANUAL}, sin activación.
- Compra única (solo plan Básico): ${COMPRA_BASICO_FORMATTED}, 50% al comenzar y 50% al terminar o en hasta ${PAGO_CUOTAS} cuotas sin interés; desde el segundo año, ${RENOVACION_ANUAL_FORMATTED} al año por hosting, dominio y soporte.

## Demos

${demos.length} demos de negocios reales: ${SITE.url}/demos/

${familias.map((f) => `- ${f.titulo}: ${f.demos.length}`).join("\n")}

## Webs por rubro

${rubrosPublicados(demos).map((r) => enlace(`/paginas-web-para/${r.slug}/`, r.titulo)).join("\n")}

## Guías 2027

Precios publicados y trámites, cada cifra con su fuente y su fecha.

${guias.map((g) => `${enlace(rutaGuia(g), g.nombre)}: ${g.og}`).join("\n")}

## Páginas

${PAGINAS.map(([ruta, descripcion]) => enlace(ruta, descripcion)).join("\n")}

## Contacto

- WhatsApp: https://wa.me/${CONTACT.whatsappNumber}
- Correo: ${EMAIL}
`;

  return new Response(texto, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": CACHE_DIRECTORIO } });
};
