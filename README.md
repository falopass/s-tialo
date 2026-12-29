# Sitiazo

Directorio de empresas y servicios de Chile, comuna por comuna: [sitiazo.cl](https://sitiazo.cl). La venta de
páginas web para pymes sigue como sección secundaria.

## Con qué está hecho

- Astro 7 con render en el servidor, en Cloudflare Workers.
- Datos del directorio en D1. Regiones, comunas y rubros en `data/*.json`.
- El sitio anterior y las demos se sirven desde R2, tal como quedaron publicados.
- Sin framework de interfaz: HTML, CSS y unos pocos guiones en TypeScript.

El mapa del código y las reglas para trabajar en él están en [AGENTS.md](AGENTS.md); la idea, los colores y las
letras, en [REFERENCIAS.md](REFERENCIAS.md).

## Comandos

```bash
npm install
npm run dev        # desarrollo
npm run typecheck  # TypeScript y Astro
npm run build      # compilación
```

Publicar es hacer `git push`: Cloudflare Workers Builds compila la rama y `main` queda en producción.

## Planes

Precios en `src/config.ts`, IVA incluido, con hosting y dominio y sin permanencia.

| Plan | Al mes | Páginas | Plazo |
| --- | ---: | --- | --- |
| Básico | $19.990 | 1 | 7 días hábiles |
| Recomendado | $29.990 | hasta 5 secciones | 10 días hábiles |
| Catálogo | $44.990 | hasta 10 | 14 días hábiles |

La mensualidad suma $29.990 de activación. Pagando el año son 12 meses por el precio de 10, sin activación. El
Básico también se puede comprar: $179.990 y $59.990 al año desde el segundo.

El código Next.js anterior está en la etiqueta `legado-next`.
