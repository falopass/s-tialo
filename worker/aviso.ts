/** Correo por cada envío del formulario. Llega a contacto@, que Email Routing reenvía a quien revisa. */
import { comunaPorSlug, rubroPorSlug } from "../src/lib/lugares.ts";

const DE = { email: "avisos@sitiazo.cl", name: "Avisos de Sitiazo" };
const PARA = "contacto@sitiazo.cl";
const ASUNTOS: Record<string, string> = { alta: "Quiere publicarse", correccion: "Pide corregir su ficha", reclamo: "Reclama o pide retirar su ficha" };
const CORREO = /^[^\s@<>"(),;:]+@[^\s@<>"(),;:]+\.[a-z]{2,}$/i;

/** Enlace de WhatsApp si el dato es un celular chileno. */
function whatsapp(dato: string): string {
  const numero = /^(?:56)?(9\d{8})$/.exec(dato.replace(/[\s+().-]/g, ""))?.[1];
  return numero ? ` · https://wa.me/56${numero}` : "";
}

/** `datos` llega validado y sin saltos de línea. */
export async function avisar(env: Env, id: number, tipo: string, empresa: string, datos: Record<string, string>): Promise<void> {
  const { negocio = "", contacto = "" } = datos;
  const comuna = comunaPorSlug.get(datos.comuna ?? "")?.nombre;
  const lineas: [string, string | undefined][] = [
    ["Negocio", negocio],
    ["Rubro", rubroPorSlug.get(datos.rubro ?? "")?.nombre],
    ["Comuna", comuna],
    ["Dirección", datos.direccion],
    ["Teléfono", datos.telefono && datos.telefono + whatsapp(datos.telefono)],
    ["Web o redes", datos.web],
    ["Ficha", empresa && `https://sitiazo.cl/empresa/${empresa}/`],
    ["Mensaje", datos.mensaje],
    ["Escribe", datos.nombre_contacto],
    ["Contacto", contacto + whatsapp(contacto)],
  ];
  const texto = [
    `${ASUNTOS[tipo] ?? tipo}. Solicitud ${id}.`,
    lineas.flatMap(([nombre, valor]) => (valor ? [`${nombre}: ${valor}`] : [])).join("\n"),
    "Todavía no se publica nada: queda guardada hasta que la revises." + (CORREO.test(contacto) ? " Si respondes este correo, le llega a quien escribió." : ""),
  ].join("\n\n");
  try {
    await env.CORREO.send({
      from: DE,
      to: PARA,
      ...(CORREO.test(contacto) ? { replyTo: contacto } : {}),
      subject: `${ASUNTOS[tipo] ?? tipo}: ${negocio}${comuna ? ` (${comuna})` : ""}`,
      text: texto,
    });
  } catch (error) {
    console.error(JSON.stringify({ evento: "aviso_fallo", id, codigo: (error as { code?: string }).code ?? "desconocido" }));
    // La solicitud no se pierde: queda marcada para encontrarla.
    await env.DB.prepare("UPDATE reclamos_alta SET estado = 'sin_aviso' WHERE id = ?1").bind(id).run();
  }
}
