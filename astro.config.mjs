import cloudflare from "@astrojs/cloudflare";
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://sitiazo.cl",
  output: "server",
  trailingSlash: "always",
  session: false,
  // El modo por defecto de Astro 7 borra el espacio entre palabras de etiquetas vecinas.
  compressHTML: true,
  // Sin comillas tipográficas automáticas: el texto de las notas queda como se publicó.
  markdown: { smartypants: false },
  // Las imágenes ya vienen en WebP con sus medidas: no se transforman al servir.
  adapter: cloudflare({ imageService: "passthrough" }),
  // Los estilos van dentro de la página: tras publicar, un archivo aparte puede faltar unos segundos.
  build: { inlineStylesheets: "always" },
  devToolbar: { enabled: false },
});
