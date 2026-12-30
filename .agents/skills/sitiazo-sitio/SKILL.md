---
name: sitiazo-sitio
description: Mapa y recetas de sitiazo.cl fuera de las demos, es decir, el directorio de empresas (portada, rubros, comunas, fichas, buscador, formulario de alta) y las páginas de venta de webs (planes, casos, blog, legales, índice /demos/). Úsala para agregar o cambiar una página, un texto, un precio, una imagen, un mensaje de WhatsApp o el aviso por correo del formulario.
---

# El sitio de Sitiazo

Astro 7 con render en el servidor, sobre Cloudflare Workers. Los negocios viven en D1 y el sitio anterior, en R2. El mapa de carpetas está en `AGENTS.md`; la idea, los colores y las letras, en `REFERENCIAS.md`. Para comprobar un cambio, skill `sitiazo-verificar`. Para una demo, `sitiazo-demo`.

## Dónde se cambia cada cosa

| Necesito… | Archivo |
|---|---|
| Precios, planes, extras, contacto, datos legales | `src/config.ts` |
| Mensajes de WhatsApp | `src/lib/contacto.ts`: `mensajeDemo`, `linkDemo` |
| Menú, pie, título y datos estructurados | `src/components/Cabecera.astro`, `Pie.astro`, `src/layouts/Base.astro` |
| Consultas de negocios | `src/lib/empresas.ts`. Ninguna página escribe SQL |
| Nombres y direcciones de rubros, comunas y regiones | `data/*.json`, leídos por `src/lib/lugares.ts` |
| Casos, preguntas, blog, páginas por rubro | `src/contenido/` |
| Catálogo de demos | `data/demos.json`. Se edita con `demo.mjs`, no a mano |
| Formulario de alta, corrección y retiro | `src/pages/publicar-empresa.astro`, `worker/api.ts` |
| Aviso por correo de cada envío | `worker/aviso.ts` |
| Redirecciones | `worker/redirecciones.ts` |
| Qué sale del sitio anterior | `worker/legado.ts` |

## Recetas

**Página nueva.** `src/pages/<ruta>.astro` con `Base` (`titulo`, `descripcion`, `ruta`, `pintura`). Las de venta de webs llevan `estudio` y `../styles/estudio.css`. Agrégala en `principal()` de `src/pages/sitemaps/[nombre].xml.ts`. Una carpeta de primer nivel no puede llamarse como un rubro o una región: `[a]/[b].astro` atiende `/<rubro>/<comuna>/`.

**Cambiar un texto de una página que venía del sitio anterior.** Solo si Diego lo pide. Actualiza su fecha en el sitemap.

**Nota de blog.** Archivo en `src/contenido/blog/` y su entrada en `posts.ts`.

**Imagen.** Las propias van en `public/img/`, en WebP. Las capturas de demos y casos están en R2 bajo `/dither/` y se usan con `Captura.astro` y `src/contenido/imagenes.json`. Las de compartir son JPG de 1200×630.

**Cifras.** El total de negocios sale de la tabla `conteos`; el de demos, de `src/lib/demos.ts`. Nunca se escriben a mano.

**Dato de un negocio.** Está en D1, no en el repo. Un cambio en `empresas` también debe actualizar `empresas_fts` y `conteos`: para una demo lo hace `demo.mjs ficha`.

## El aviso por correo

Cada envío del formulario queda en `reclamos_alta` y sale un correo de `avisos@sitiazo.cl` a `contacto@sitiazo.cl`, que Email Routing reenvía a Diego. Si la persona dejó un correo, «Responder» le escribe a ella. Si el envío falla, la fila queda con `estado = 'sin_aviso'`: el dato no se pierde. Las vistas previas no guardan ni avisan.

## Cuidados

- No se inventan datos: lo que falta, no se muestra. No se publica un rubro ni una comuna sin negocios.
- `src/styles/base.css`: la parte de arriba es el prototipo aprobado; lo nuevo va al final.
- Movimiento: solo `transform` y `opacity`, y se apaga con `prefers-reduced-motion`.
- Las direcciones que ya existen no cambian. Si una tiene que moverse, lleva 301.
- Textos en español neutro con tú, sin guion largo.
