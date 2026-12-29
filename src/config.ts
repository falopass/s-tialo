/** Datos del negocio y precios. Ninguna página los escribe a mano. */

export const SITE = {
  name: "Sitiazo",
  url: "https://sitiazo.cl",
  tagline: "Páginas web que sí venden.",
  description:
    "Estudio de diseño web para pymes chilenas. Páginas que venden, listas en 7 días desde $19.990 al mes con hosting y dominio incluidos. Desde el Maule para todo Chile.",
  locale: "es-CL",
  ogLocale: "es_CL",
  currency: "CLP",
} as const;

export const MARCA = "Sitiazo.cl";
export const EMAIL = "hola@sitiazo.cl";

/** Clave pública del widget Turnstile. Vacía: el formulario de alta se muestra sin envío. */
export const TURNSTILE_SITE_KEY: string = "";

const WHATSAPP = "56962343671";
export const CONTACT = {
  whatsappNumber: WHATSAPP,
  whatsappDisplay: "+56 9 6234 3671",
  telephone: `+${WHATSAPP}`,
} as const;

export const linkWhatsApp = (mensaje: string) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensaje)}`;
export const WHATSAPP_CONTACTO = linkWhatsApp("Hola Sitiazo! Quiero conversar sobre un proyecto web 🟡");

export const formatCLP = (monto: number) => `$${monto.toLocaleString("es-CL")}`;

// Modelo de cobro: mensualidad por plan, todo incluido y sin permanencia. La compra única existe
// solo para el Básico y lleva renovación anual.
const MENSUAL_BASICO = 19_990;
const MENSUAL_RECOMENDADO = 29_990;
const MENSUAL_CATALOGO = 44_990;
export const ACTIVACION = 29_990;
export const ACTIVACION_FORMATTED = formatCLP(ACTIVACION);
export const MESES_PAGADOS_ANUAL = 10;
export const COMPRA_BASICO = 179_990;
export const COMPRA_BASICO_FORMATTED = formatCLP(COMPRA_BASICO);
export const RENOVACION_ANUAL = 59_990;
export const RENOVACION_ANUAL_FORMATTED = formatCLP(RENOVACION_ANUAL);
export const PRECIOS_NOTA = "IVA incluido";
export const PAGO_CUOTAS = 3;
/** Oferta vencida el 2026-11-15. Queda porque las preguntas y el catálogo de ofertas publicados la nombran. */
export const OFERTA_ACTIVACION_FECHA = "15 de noviembre";

export const cuotas = (precio: number) => ({ n: PAGO_CUOTAS, montoFormatted: formatCLP(Math.ceil(precio / PAGO_CUOTAS)) });

export type PlanId = "basico" | "recomendado" | "catalogo";

export interface Plan {
  id: PlanId;
  name: string;
  price: number;
  priceFormatted: string;
  annualFormatted: string;
  deliveryDays: number;
  deliveryLabel: string;
  pages: string;
  description: string;
  features: string[];
}

const plan = (p: Omit<Plan, "priceFormatted" | "annualFormatted" | "deliveryLabel">): Plan => ({
  ...p,
  priceFormatted: formatCLP(p.price),
  annualFormatted: formatCLP(p.price * MESES_PAGADOS_ANUAL),
  deliveryLabel: `${p.deliveryDays} días hábiles`,
});

export const PLANS: Record<PlanId, Plan> = {
  basico: plan({
    id: "basico",
    name: "Básico",
    price: MENSUAL_BASICO,
    deliveryDays: 7,
    pages: "1 página",
    description: "Perfecto para almacenes, peluquerías y negocios de barrio.",
    features: ["1 página web", "Diseño editorial a medida", "Botón directo a WhatsApp", "Responsive mobile-first", "Entrega en 7 días hábiles"],
  }),
  recomendado: plan({
    id: "recomendado",
    name: "Recomendado",
    price: MENSUAL_RECOMENDADO,
    deliveryDays: 10,
    pages: "5 páginas",
    description: "Ideal para servicios profesionales y restaurantes.",
    features: ["Hasta 5 secciones", "Blog integrado", "Diseño editorial a medida", "SEO local (Google My Business)", "Responsive mobile-first", "Entrega en 10 días hábiles"],
  }),
  catalogo: plan({
    id: "catalogo",
    name: "Catálogo",
    price: MENSUAL_CATALOGO,
    deliveryDays: 14,
    pages: "Hasta 10 páginas",
    description: "Para tiendas, estéticas y servicios premium.",
    features: [
      "Hasta 10 productos o servicios",
      "Fichas con foto y precio",
      "Carrito: el pedido te llega por WhatsApp o con transferencia",
      "Filtros y búsqueda",
      "Cal.com integrado",
      "SEO local + Schema.org",
      "Entrega en 14 días hábiles",
    ],
  }),
};

export const PLANS_ARRAY: Plan[] = [PLANS.basico, PLANS.recomendado, PLANS.catalogo];
export const PLAN_COMPRA: PlanId = "basico";
export const STARTING_PRICE = `${PLANS.basico.priceFormatted} al mes`;

export const EXTRAS = [
  { name: "Logo", price: "$29.990", desc: "Diseño de logo editorial que calza con tu web." },
  { name: "Sesión de fotos", price: "$49.990", desc: "Fotos de tus productos o espacio. Región del Maule." },
  { name: "Posts extra", price: "$19.990 c/u", desc: "Notas de blog o fichas de producto adicionales." },
];

export const LEGAL = {
  ownerName: "Diego Bravo Opazo",
  city: "Curicó",
  region: "Región del Maule",
  address: { "@type": "PostalAddress", addressLocality: "Curicó", addressRegion: "Maule", addressCountry: "CL" },
} as const;

export const ORGANIZACION_ID = `${SITE.url}/#organizacion`;

const REGIONES_ATENDIDAS = [
  "Región del Maule",
  "Región Metropolitana",
  "Región de Valparaíso",
  "Región de Coquimbo",
  "Región de O’Higgins",
  "Región del Biobío",
  "Región de La Araucanía",
  "Región de Los Lagos",
];
const CIUDADES_ATENDIDAS = ["Santiago", "Valparaíso", "Viña del Mar", "La Serena", "Rancagua", "Concepción", "Temuco", "Puerto Montt", "Talca", "San Clemente", "Curicó", "Linares"];

export const SCHEMA = {
  localBusiness: {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": ORGANIZACION_ID,
    name: MARCA,
    description: SITE.description,
    email: EMAIL,
    url: SITE.url,
    telephone: CONTACT.telephone,
    address: LEGAL.address,
    priceRange: `${PLANS.basico.priceFormatted} - ${PLANS.catalogo.priceFormatted}`,
    image: `${SITE.url}/og-image.png`,
    slogan: SITE.tagline,
    areaServed: [
      ...REGIONES_ATENDIDAS.map((name) => ({ "@type": "State", name })),
      ...CIUDADES_ATENDIDAS.map((name) => ({ "@type": "City", name })),
      { "@type": "Country", name: "Chile" },
    ],
    knowsAbout: ["Diseño web para pymes", "Páginas web para negocios", "Catálogos online con WhatsApp", "SEO local"],
    founder: { "@type": "Person", name: LEGAL.ownerName },
  },
  website: {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: MARCA,
    url: SITE.url,
    inLanguage: SITE.locale,
    publisher: { "@id": ORGANIZACION_ID },
  },
  offerCatalog: {
    "@context": "https://schema.org",
    "@type": "OfferCatalog",
    name: `Planes de diseño web de ${MARCA}`,
    url: `${SITE.url}/planes/`,
    itemListElement: PLANS_ARRAY.map((p) => ({
      "@type": "Offer",
      name: `Plan ${p.name}`,
      description: `${p.description} ${PRECIOS_NOTA}. Activación $0 hasta el ${OFERTA_ACTIVACION_FECHA} de 2026; después ${ACTIVACION_FORMATTED}.`,
      price: p.price,
      priceCurrency: SITE.currency,
      priceSpecification: { "@type": "UnitPriceSpecification", price: p.price, priceCurrency: SITE.currency, unitCode: "MON" },
      availability: "https://schema.org/InStock",
      itemOffered: { "@type": "Service", name: `Plan ${p.name}, ${MARCA}`, provider: { "@id": ORGANIZACION_ID } },
    })),
  },
};
