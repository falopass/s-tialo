import { STARTING_PRICE } from '../config.ts'

export interface PostMeta {
  slug: string
  title: string
  description: string
  date: string        // 'Marzo 2026' — para display
  dateISO: string     // '2026-03-01' — para schema / OG
  readTime: string
  /** <title> de 50 a 60 caracteres; sin él sale el título de la nota. */
  seo?: string
  /** Para compartir, hasta 118 caracteres. */
  og?: string
  /** Última revisión del texto (AAAA-MM-DD). */
  actualizado?: string
  tags: string[]
  image?: string
  featured?: boolean
}

export const posts: PostMeta[] = [
  {
    slug: 'precios-paginas-web-pymes-chile-2026',
    title: 'Cuánto cuesta hacer una página web para una pyme en Chile (precios 2027).',
    seo: 'Cuánto cuesta una página web en Chile en 2027 | Sitiazo',
    description:
      `Cuánto cuesta una página web para pymes en Chile en 2027: mensualidad desde ${STARTING_PRICE}, compra única, costo del dominio .cl y qué preguntar antes.`,
    og: `Precios de páginas web para pymes en Chile en 2027, desde ${STARTING_PRICE} y con el dominio .cl explicado.`,
    actualizado: '2026-12-30',
    date: 'Marzo 2026',
    dateISO: '2026-03-01',
    readTime: '8 MIN',
    tags: ['PRECIOS', 'PYMES', 'GUÍA'],
    featured: true,
  },
  {
    slug: 'whatsapp-business-pagina-web-pymes',
    title: 'WhatsApp Business + página web: cómo combinarlos para vender más.',
    seo: 'WhatsApp Business y página web para pymes | Sitiazo.cl',
    og: 'Cómo unir WhatsApp Business con tu página web para que la visita termine en un mensaje.',
    actualizado: '2026-12-30',
    description:
      'Por qué WhatsApp es el mejor canal de venta para pymes chilenas y cómo unirlo con tu página web para que cada visita termine en un mensaje.',
    date: 'Abril 2026',
    dateISO: '2026-04-01',
    readTime: '7 MIN',
    tags: ['WHATSAPP', 'VENTAS', 'GUÍA'],
    image: '/images/still-lifes/blog-whatsapp.webp',
  },
  {
    slug: 'pagina-web-o-instagram-pyme',
    title: 'Página web o solo Instagram: qué le conviene a tu pyme.',
    seo: 'Página web o Instagram: qué le conviene a tu pyme | Sitiazo',
    og: 'Qué hace bien Instagram, qué hace una web y cuándo tu pyme necesita las dos.',
    actualizado: '2026-12-30',
    description:
      'Instagram y una página web hacen trabajos distintos. Cuándo basta con Instagram, cuándo necesitas web y cómo combinarlos para vender más.',
    date: 'Octubre 2026',
    dateISO: '2026-10-23',
    readTime: '2 MIN',
    tags: ['INSTAGRAM', 'PYMES', 'GUÍA'],
  },
  {
    slug: 'como-aparecer-en-google-maps',
    title: 'Cómo aparecer en Google Maps con tu negocio, paso a paso.',
    seo: 'Cómo aparecer en Google Maps gratis en Chile | Sitiazo.cl',
    description:
      'Crea y verifica gratis tu Perfil de Empresa de Google, complétalo con horario y fotos, y pide reseñas para aparecer cuando buscan tu rubro cerca.',
    og: 'Cinco pasos para crear, verificar y completar gratis la ficha de tu negocio en Google Maps.',
    actualizado: '2026-12-30',
    date: 'Octubre 2026',
    dateISO: '2026-10-23',
    readTime: '2 MIN',
    tags: ['GOOGLE', 'SEO LOCAL', 'GUÍA'],
  },
  {
    slug: 'dominio-cl-como-comprarlo',
    title: 'Dominio .cl: cuánto cuesta y cómo comprarlo.',
    seo: 'Comprar dominio .cl en Chile: precio 2027 y pasos | Sitiazo',
    description:
      'Un dominio .cl cuesta $9.990 al año en NIC Chile, exento de IVA. Tarifas de 1 a 10 años, transferencia y los pasos para inscribirlo a tu nombre.',
    og: 'Precio oficial de NIC Chile ($9.990 al año), pasos para inscribir tu .cl y cómo conectarlo a tu web.',
    actualizado: '2026-12-30',
    date: 'Octubre 2026',
    dateISO: '2026-10-23',
    readTime: '2 MIN',
    tags: ['DOMINIO', 'PYMES', 'GUÍA'],
  },
  {
    slug: 'que-debe-tener-web-restaurante',
    title: 'Qué debe tener la página web de un restaurante.',
    seo: 'Página web de un restaurante: qué debe tener | Sitiazo.cl',
    description:
      'Qué debe tener la página web de un restaurante en Chile: carta legible en el celular, horario, cómo llegar, pedidos por WhatsApp y fotos reales.',
    og: 'Lo esencial en la web de un restaurante: carta legible, horario, cómo llegar y WhatsApp.',
    actualizado: '2026-12-30',
    date: 'Octubre 2026',
    dateISO: '2026-10-23',
    readTime: '2 MIN',
    tags: ['RESTAURANTES', 'PYMES', 'GUÍA'],
  },
]

export function getPost(slug: string): PostMeta | undefined {
  return posts.find((p) => p.slug === slug)
}
