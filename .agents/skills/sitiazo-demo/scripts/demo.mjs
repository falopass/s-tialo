// Pasos de una demo que no son diseño. Solo usa Node: no compila ni instala nada. Desde la raíz del repo:
//   demo.mjs crear <slug>             copia la plantilla a src/pages/demos/<slug>/
//   demo.mjs catalogo <slug>          revisa la carpeta y la anota en data/demos.json y data/demos-con-ficha.json
//   demo.mjs ficha <slug> [--enviar]  crea o completa su ficha en D1; sin --enviar solo muestra qué haría
//   demo.mjs revisar                  cruza carpetas y catálogo
// catalogo y ficha leen D1 con CLOUDFLARE_API_TOKEN y CLOUDFLARE_ACCOUNT_ID, que nunca se imprimen.
import { cpSync, existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const PAGINAS = "src/pages/demos";
const BASE = "d5dc61af-5520-4a8f-b9ee-3aa392743efb";
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const FONO = /^\+56\d{9}$/;
const FECHA = /^\d{4}-\d{2}-\d{2}$/;
const [orden, slug] = process.argv.slice(2);
const enviar = process.argv.includes("--enviar");

const salir = (mensaje) => {
  console.error(mensaje);
  process.exit(1);
};
const json = (ruta) => JSON.parse(readFileSync(ruta, "utf8"));
const carpeta = (s) => join(PAGINAS, s);
const simple = (t) => t.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const sql = (v) => (v === null || v === undefined ? "NULL" : typeof v === "number" ? String(v) : `'${String(v).replaceAll("'", "''")}'`);

async function d1(consulta) {
  const { CLOUDFLARE_API_TOKEN: llave, CLOUDFLARE_ACCOUNT_ID: cuenta } = process.env;
  if (!llave || !cuenta) salir("Faltan CLOUDFLARE_API_TOKEN y CLOUDFLARE_ACCOUNT_ID en el entorno.");
  const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${cuenta}/d1/database/${BASE}/query`, {
    method: "POST",
    headers: { authorization: `Bearer ${llave}`, "content-type": "application/json" },
    body: JSON.stringify({ sql: consulta }),
  });
  const datos = await r.json();
  if (!datos.success) salir(`D1: ${JSON.stringify(datos.errors).slice(0, 400)}`);
  return datos.result.map((x) => x.results);
}

/** Lee _negocio.json y revisa la carpeta. Corta con la lista completa de problemas. */
function leerNegocio() {
  const dir = carpeta(slug);
  if (!existsSync(join(dir, "_negocio.json"))) salir(`No existe ${dir}/_negocio.json. Empieza con: demo.mjs crear ${slug}`);
  const n = json(join(dir, "_negocio.json"));
  const comuna = json("data/comunas.json").find((c) => c.slug === n.comuna);
  const rubro = json("data/rubros.json").find((r) => r.slug === n.rubroDirectorio);
  const { familias } = json("data/demos.json");
  const mal = [];
  for (const campo of ["nombre", "rubro"]) if (!n[campo]?.trim()) mal.push(`falta ${campo}`);
  if (!comuna) mal.push(`comuna «${n.comuna}» no está en data/comunas.json (va el slug)`);
  if (!rubro) mal.push(`rubroDirectorio «${n.rubroDirectorio}» no está en data/rubros.json (va el slug)`);
  if (!familias.includes(n.familia)) mal.push(`familia «${n.familia}»; opciones: ${familias.join(", ")}`);
  if (!FECHA.test(n.creado ?? "")) mal.push("creado va como AAAA-MM-DD: el día en que se leyeron los datos");
  for (const campo of ["telefono", "whatsapp"]) if (n[campo] && !FONO.test(n[campo])) mal.push(`${campo} va como +56 y 9 dígitos, sin espacios`);
  for (const campo of ["web", "instagram", "facebook", "fuente"]) if (n[campo] && !/^https:\/\//.test(n[campo])) mal.push(`${campo} va como dirección https completa`);
  for (const archivo of ["index.astro", "_fotos/compartir.jpg"]) if (!existsSync(join(dir, archivo))) mal.push(`falta ${archivo}`);
  if (existsSync(join(dir, "index.astro")) && !readFileSync(join(dir, "index.astro"), "utf8").includes(`slug="${slug}"`)) mal.push(`index.astro tiene que pasar slug="${slug}" al armazón`);
  if (existsSync(join(dir, "_fotos")))
    for (const foto of readdirSync(join(dir, "_fotos"))) {
      const kb = Math.round(statSync(join(dir, "_fotos", foto)).size / 1024);
      if (kb > 250) mal.push(`_fotos/${foto} pesa ${kb} KB (máximo 250)`);
    }
  if (mal.length) salir(`${slug}:\n- ${mal.join("\n- ")}`);
  return { n, comuna, rubro };
}

/** Una ficha retirada suele ser un pedido del dueño: no se le hace demo sin preguntar. */
function activa(ficha) {
  if (ficha && ficha.estado !== "activa") salir(`La ficha ${ficha.slug} está «${ficha.estado}». Pregunta a Diego antes de seguir.`);
  return ficha;
}

/** La ficha que ya tiene este negocio, o null. Con más de una candidata se detiene. */
async function buscarFicha({ n, comuna }) {
  const anotada = json("data/demos-con-ficha.json")[slug];
  const [filas] = await d1(
    `SELECT id, slug, nombre, rubro, cut, telefono, whatsapp, direccion, completa, demo_slug, estado FROM empresas WHERE cut = ${sql(comuna.cut)} OR slug IN (${sql(slug)}, ${sql(anotada ?? slug)})`,
  );
  const directa = filas.find((f) => f.slug === anotada) ?? filas.find((f) => f.demo_slug === slug);
  if (directa) return { ficha: activa(directa), filas };
  const fonos = [n.telefono, n.whatsapp].filter(Boolean);
  const parecidas = filas.filter((f) => f.cut === comuna.cut && (simple(f.nombre) === simple(n.nombre) || fonos.includes(f.telefono) || fonos.includes(f.whatsapp)));
  if (parecidas.length > 1)
    salir(`Hay ${parecidas.length} fichas parecidas. Anota la correcta en data/demos-con-ficha.json ("${slug}": "<ficha>") y repite:\n- ${parecidas.map((f) => `${f.slug} (${f.nombre})`).join("\n- ")}`);
  return { ficha: activa(parecidas[0] ?? null), filas };
}

function crear() {
  if (existsSync(carpeta(slug))) salir(`Ya existe ${carpeta(slug)}`);
  cpSync(join(dirname(fileURLToPath(import.meta.url)), "..", "plantilla"), carpeta(slug), { recursive: true });
  const pagina = join(carpeta(slug), "index.astro");
  writeFileSync(pagina, readFileSync(pagina, "utf8").replace("__SLUG__", slug));
  console.log(`Lista ${carpeta(slug)}. Sigue: _negocio.json, _fotos/ (hero.webp y compartir.jpg de 1200×630), diseño y «demo.mjs catalogo ${slug}».`);
}

async function catalogo() {
  const datos = leerNegocio();
  const { n, comuna } = datos;
  const { ficha, filas } = await buscarFicha(datos);
  // Una demo nueva estrena ficha con su mismo slug, salvo que ya lo use otro negocio.
  const destino = ficha?.slug ?? (filas.some((f) => f.slug === slug) ? `${slug}-${comuna.slug}` : slug);

  const actual = json("data/demos.json");
  const entrada = { slug, nombre: n.nombre, rubro: n.rubro, ciudad: comuna.nombre, familia: n.familia, creado: n.creado, nueva: true };
  const demos = actual.demos.filter((d) => d.slug !== slug);
  const ultima = demos.findLastIndex((d) => d.familia === n.familia);
  demos.splice(ultima + 1 || demos.length, 0, entrada);
  writeFileSync("data/demos.json", `{"familias":${JSON.stringify(actual.familias).replaceAll('","', '", "')},\n"demos":[\n${demos.map((d) => JSON.stringify(d)).join(",\n")}\n]}\n`);

  const fichas = { ...json("data/demos-con-ficha.json"), [slug]: destino };
  const lineas = Object.keys(fichas).sort().map((s) => `${JSON.stringify(s)}: ${JSON.stringify(fichas[s])}`);
  writeFileSync("data/demos-con-ficha.json", `{\n${lineas.join(",\n")}\n}`);
  console.log(`${demos.length} demos. ${slug} → /empresa/${destino}/ (${ficha ? "ya existe" : "nueva: se crea con «ficha --enviar» después de publicar"}).`);
}

async function ficha() {
  const datos = leerNegocio();
  const { n, comuna, rubro } = datos;
  const destino = json("data/demos-con-ficha.json")[slug];
  if (!destino) salir(`Primero: demo.mjs catalogo ${slug}`);
  const { ficha: actual } = await buscarFicha(datos);
  if (actual && actual.slug !== destino) salir(`La ficha encontrada es ${actual.slug} y el catálogo apunta a ${destino}. Repite «catalogo».`);
  const completa = (f) => Number(Boolean((f.telefono || f.whatsapp) && f.direccion));
  const DATOS = ["detalle", "direccion", "telefono", "whatsapp", "web", "instagram", "facebook", "horario"];
  let consulta;
  if (actual) {
    // Lo recién leído manda; lo que falta aquí se conserva.
    const queda = Object.fromEntries(DATOS.map((c) => [c, n[c] ?? actual[c]]));
    const cambia = completa(queda) - actual.completa;
    consulta = `UPDATE empresas SET ${DATOS.map((c) => `${c} = COALESCE(${sql(n[c])}, ${c})`).join(", ")}, tiene_demo = 1, demo_slug = ${sql(slug)}, verificado_el = ${sql(n.creado)}, completa = ${completa(queda)} WHERE id = ${actual.id}`;
    if (cambia)
      consulta += `; UPDATE conteos SET completas = completas + ${cambia} WHERE rubro IN (${sql(actual.rubro)}, '*') AND lugar IN (${sql(actual.cut)}, ${sql(`r${comuna.region}`)}, 'cl')`;
  } else {
    const lista = completa(n);
    const id = `(SELECT id FROM empresas WHERE slug = ${sql(destino)})`;
    const texto = [rubro.nombre, rubro.singular, n.detalle ?? n.rubro, comuna.nombre].join(" ");
    const lugares = [comuna.cut, `r${comuna.region}`, "cl"];
    consulta = [
      `INSERT INTO empresas (slug, nombre, rubro, cut, region, ${DATOS.join(", ")}, tiene_demo, demo_slug, fuente_tipo, fuente_url, verificado_el, completa) VALUES (${[destino, n.nombre, rubro.slug, comuna.cut, comuna.region, ...DATOS.map((c) => (c === "detalle" ? (n.detalle ?? n.rubro) : n[c])), 1, slug, "ficha", n.fuente, n.creado, lista].map(sql).join(", ")})`,
      `INSERT INTO empresas_fts (rowid, nombre, texto) VALUES (${id}, ${sql(n.nombre)}, ${sql(texto)})`,
      `INSERT INTO conteos (rubro, lugar, n, completas) VALUES ${[rubro.slug, "*"].flatMap((r) => lugares.map((l) => `(${sql(r)}, ${sql(l)}, 1, ${lista})`)).join(", ")} ON CONFLICT (rubro, lugar) DO UPDATE SET n = n + 1, completas = completas + excluded.completas`,
    ].join("; ");
  }
  console.log(`${actual ? "Completa" : "Crea"} /empresa/${destino}/`);
  if (!enviar) return console.log(`${consulta.replaceAll("; ", ";\n")}\n\nEnsayo: no se escribió nada. Con --enviar se guarda.`);
  await d1(consulta);
  const [filas] = await d1(`SELECT slug, demo_slug, completa FROM empresas WHERE slug = ${sql(destino)}`);
  console.log("Guardada:", JSON.stringify(filas[0]));
}

function revisar() {
  const { demos } = json("data/demos.json");
  const fichas = json("data/demos-con-ficha.json");
  const nuevas = new Set(demos.filter((d) => d.nueva).map((d) => d.slug));
  const carpetas = existsSync(PAGINAS) ? readdirSync(PAGINAS, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name) : [];
  const mal = [
    ...carpetas.filter((s) => !nuevas.has(s)).map((s) => `${s}: tiene carpeta y no está en el catálogo como nueva`),
    ...[...nuevas].filter((s) => !carpetas.includes(s)).map((s) => `${s}: está como nueva y no tiene carpeta`),
    ...[...nuevas].filter((s) => !fichas[s]).map((s) => `${s}: sin ficha anotada`),
  ];
  console.log(`${demos.length} demos, ${nuevas.size} hechas en este sitio.`);
  if (mal.length) salir(`- ${mal.join("\n- ")}`);
}

const ORDENES = { crear, catalogo, ficha, revisar };
if (!Object.hasOwn(ORDENES, orden ?? "")) salir("Uso: demo.mjs crear|catalogo|ficha <slug> [--enviar] · demo.mjs revisar");
if (orden !== "revisar" && !SLUG.test(slug ?? "")) salir("Falta el slug: minúsculas, números y guiones.");
await ORDENES[orden]();
