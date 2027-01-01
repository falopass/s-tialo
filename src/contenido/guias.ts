/** Guías con datos y precios. No leen D1: cada cifra está en la página con su fuente y su fecha. */
export interface Guia {
  slug: string;
  /** El h1. */
  nombre: string;
  /** <title> de 50 a 60 caracteres. */
  seo: string;
  /** 135 a 155 caracteres. */
  descripcion: string;
  /** Hasta 118 caracteres. */
  og: string;
  /** Texto de los enlaces que llevan aquí. */
  enlace: string;
  publicada: string;
  revisada: string;
}

const HOY = { publicada: "2026-12-30", revisada: "2026-12-30" };
const NUEVA = { publicada: "2027-01-01", revisada: "2027-01-01" };
const REVISADA = { publicada: "2026-12-30", revisada: "2027-01-01" };

export const guias: Guia[] = [
  {
    slug: "indice-servicios-pyme-chile-2027",
    nombre: "Índice Nacional de Servicios y Rubros Pyme Chile 2027",
    seo: "Índice de servicios y rubros pyme en Chile 2027 | Sitiazo",
    descripcion: "Cuántos negocios y servicios publican su dirección o teléfono en cada región de Chile, por rubro y por habitante, y cuántos muestran web. Con descarga.",
    og: "Negocios y servicios por región, rubro y habitante, con fuentes abiertas y tabla para descargar.",
    enlace: "Índice de servicios y rubros pyme 2027",
    ...HOY,
  },
  {
    slug: "como-verificar-electricista-sec-chile-2027",
    nombre: "Cómo verificar a un electricista SEC en Chile",
    seo: "Cómo verificar si un electricista es SEC en 2027 | Sitiazo",
    descripcion: "Revisa gratis si tu electricista o gasfíter tiene licencia SEC vigente, qué puede hacer cada clase (A, B, C y D) y qué es el TE1 que debes exigir.",
    og: "Los pasos para comprobar la licencia SEC, qué puede hacer cada clase y qué papel exigir.",
    enlace: "Cómo verificar a un electricista SEC",
    ...HOY,
  },
  {
    slug: "cuanto-cuesta-gasfiter-chile-2027",
    nombre: "Cuánto cuesta un gasfíter en Chile en 2027",
    seo: "Cuánto cuesta un gasfíter en Chile: precios 2027 | Sitiazo",
    descripcion: "Precios de gasfíter publicados en Chile: visita, destape, instalación y mantención de calefont, con su fuente, su fecha y cuándo necesitas licencia SEC.",
    og: "Visita, destape, calefont y certificación: precios publicados, con fuente y fecha.",
    enlace: "Cuánto cuesta un gasfíter",
    ...HOY,
  },
  {
    slug: "cuanto-cuesta-contador-pyme-chile-2027",
    nombre: "Cuánto cobra un contador para una pyme en 2027",
    seo: "Cuánto cobra un contador al mes a una pyme en 2027 | Sitiazo",
    descripcion: "Planes de contador para pymes en Chile, desde $19.990 más IVA al mes: qué incluye cada uno, qué se cobra aparte y en qué fechas vence el F29 en 2027.",
    og: "Planes mensuales comparados, lo que se cobra aparte y las fechas del F29 en 2027.",
    enlace: "Cuánto cobra un contador para una pyme",
    ...REVISADA,
  },
  {
    slug: "cuanto-cuesta-consulta-veterinaria-chile-2027",
    nombre: "Cuánto cuesta una consulta veterinaria en Chile en 2027",
    seo: "Cuánto cuesta una consulta veterinaria en 2027 | Sitiazo",
    descripcion: "Precio de la consulta veterinaria en Chile: particular, de urgencia, de especialidad y municipal, con valores publicados por clínicas de tres regiones.",
    og: "Consulta general, urgencia y atención municipal: valores publicados, con fuente y fecha.",
    enlace: "Cuánto cuesta una consulta veterinaria",
    ...HOY,
  },
  {
    slug: "cuanto-cuesta-construir-casa-m2-chile-2027",
    nombre: "Cuánto cuesta construir una casa por m² en Chile en 2027",
    seo: "Cuánto cuesta construir una casa en 2027: valor m² | Sitiazo",
    descripcion: "Valor del metro cuadrado de construcción en Chile por material y terminaciones, la tabla oficial del MINVU para el permiso y lo que no trae el presupuesto.",
    og: "Precio de mercado por m², tabla oficial del MINVU y los gastos que el presupuesto no trae.",
    enlace: "Cuánto cuesta construir una casa por m²",
    ...REVISADA,
  },
  {
    slug: "licencia-de-conducir-clase-b-precio-chile-2027",
    nombre: "Licencia de conducir clase\u00a0B: precio y requisitos 2027",
    seo: "Licencia de conducir clase B: precio y requisitos 2027",
    descripcion: "Cuánto cuesta sacar la licencia clase B por primera vez: derecho municipal en siete comunas, curso de manejo, requisitos, exámenes y qué pasa si repruebas.",
    og: "Derecho municipal por comuna, precio del curso de manejo, requisitos y exámenes.",
    enlace: "Precio de la licencia de conducir clase B",
    ...HOY,
  },
  {
    slug: "decreto-68-oguc-2027-construccion-chile",
    nombre: "Decreto 68 de la OGUC: qué cambia al construir en 2027",
    seo: "Decreto 68 OGUC 2027: densidad y estacionamientos | Sitiazo",
    descripcion: "Densidad de 2,8 y 1,4 habitantes por vivienda, rebaja de estacionamientos hasta 50 % y conjuntos armónicos desde 2.500 m²: guía práctica del D.S. 68.",
    og: "D.S. 68/2026: densidad 2,8 y 1,4, estacionamientos hasta 50 % menos y conjuntos armónicos.",
    enlace: "Decreto 68 de la OGUC: densidad y estacionamientos",
    ...NUEVA,
  },
  {
    slug: "subsidio-contratacion-2027-pymes-chile",
    nombre: "Subsidio a la contratación 2027 para pymes: qué se sabe",
    seo: "Subsidio contratación 2027 pymes: qué se sabe | Sitiazo",
    descripcion: "Qué se sabe del anuncio de la Cadena Nacional del 31 de diciembre: sobre US$ 500 millones en 2027, sin bases ni montos. Diferencias con el SUE y checklist.",
    og: "Anuncio de la Cadena: sobre US$ 500 millones en 2027. Sin bases ni montos aún; checklist para tu pyme.",
    enlace: "Subsidio a la contratación 2027: qué hay y qué falta",
    ...NUEVA,
  },
  {
    slug: "sala-cuna-universal-2027-pymes",
    nombre: "Sala Cuna Universal 2027: qué cambia para las pymes",
    seo: "Sala Cuna Universal 2027 para pymes: qué cambia | Sitiazo",
    descripcion: "Estado legal al 1 de enero de 2027, qué cambia con el umbral de 20 trabajadoras, cotización de 0,30 % compensada y gradualidad de 4 años.",
    og: "Despachada y con visto bueno del TC, aún sin publicación. Umbral, cotización 0,30 % y gradualidad.",
    enlace: "Sala Cuna Universal 2027: qué cambia para tu pyme",
    ...NUEVA,
  },
];

/** Rubro del directorio → guía que enlaza su página. */
const DE_RUBRO: Record<string, string> = {
  electricistas: "como-verificar-electricista-sec-chile-2027",
  gasfiter: "cuanto-cuesta-gasfiter-chile-2027",
  contadores: "cuanto-cuesta-contador-pyme-chile-2027",
  veterinarias: "cuanto-cuesta-consulta-veterinaria-chile-2027",
  constructoras: "cuanto-cuesta-construir-casa-m2-chile-2027",
  "escuelas-de-conductores": "licencia-de-conducir-clase-b-precio-chile-2027",
};

export const rutaGuia = (g: Guia) => `/guias/${g.slug}/`;
export const guiaPorSlug = new Map(guias.map((g) => [g.slug, g]));
export const guiaDeRubro = (rubro: string) => guiaPorSlug.get(DE_RUBRO[rubro] ?? "");
