/** Mensajes de WhatsApp del estudio y cómo se paga cada plan. Lo usan las páginas y sus scripts. */
import {
  ACTIVACION_FORMATTED,
  COMPRA_BASICO,
  COMPRA_BASICO_FORMATTED,
  cuotas,
  linkWhatsApp,
  MESES_PAGADOS_ANUAL,
  PAGO_CUOTAS,
  PLAN_COMPRA,
  PLANS,
  PRECIOS_NOTA,
  RENOVACION_ANUAL_FORMATTED,
  type PlanId,
} from "../config.ts";

export const CTA_DEMO = "Pide tu demo";
export const MAX_NEGOCIO = 48;

export const limpiarNegocio = (texto: string) => texto.replace(/\s+/g, " ").trim().slice(0, MAX_NEGOCIO);

export type Pago = "mensual" | "anual" | "unico";

export const ETIQUETAS_PAGO: Record<Pago, string> = { mensual: "Mensual", anual: "Anual", unico: "Compra única" };

/** La compra única solo existe en el Básico. */
export const pagosDe = (plan: PlanId): Pago[] => (plan === PLAN_COMPRA ? ["mensual", "anual", "unico"] : ["mensual", "anual"]);

export function textoPago(plan: PlanId, pago: Pago): string {
  const p = PLANS[plan];
  if (pago === "anual") return `${p.annualFormatted} por 12 meses: pagas ${MESES_PAGADOS_ANUAL} y sin activación. Se paga cuando te entregamos la web.`;
  if (pago === "unico" && plan === PLAN_COMPRA) {
    const { n, montoFormatted } = cuotas(COMPRA_BASICO);
    return `${COMPRA_BASICO_FORMATTED}: 50% al comenzar y 50% al terminar, o ${n} cuotas de ${montoFormatted} sin interés. Desde el segundo año, ${RENOVACION_ANUAL_FORMATTED} al año.`;
  }
  return `${p.priceFormatted} al mes, ${PRECIOS_NOTA}, con hosting, dominio y ajustes incluidos, más ${ACTIVACION_FORMATTED} de activación. Sin permanencia.`;
}

export function precioPrincipal(plan: PlanId, pago: Pago): string {
  const p = PLANS[plan];
  if (pago === "anual") return `${p.annualFormatted} al año`;
  if (pago === "unico" && plan === PLAN_COMPRA) return COMPRA_BASICO_FORMATTED;
  return `${p.priceFormatted} al mes`;
}

interface Contexto {
  negocio?: string;
  demo?: { nombre: string; rubro: string };
  plan?: PlanId;
  pago?: Pago;
}

export function mensajeDemo({ negocio = "", demo, plan, pago = "mensual" }: Contexto = {}): string {
  const n = limpiarNegocio(negocio);
  if (plan) {
    const real: Pago = pago === "unico" && plan !== PLAN_COMPRA ? "anual" : pago;
    const detalle =
      real === "anual"
        ? `${PLANS[plan].annualFormatted} al año`
        : real === "unico"
          ? `compra única de ${COMPRA_BASICO_FORMATTED}, hasta ${PAGO_CUOTAS} cuotas`
          : `${PLANS[plan].priceFormatted} al mes, ${PRECIOS_NOTA}`;
    return `Hola Sitiazo, quiero el plan ${PLANS[plan].name} (${detalle}) para ${n || "mi negocio"}. Este es el Instagram o la ficha de Google: `;
  }
  if (demo) return `Hola Sitiazo, vi el demo de ${demo.nombre} (${demo.rubro.toLocaleLowerCase("es")}) y quiero uno así para ${n || "mi negocio"}. Este es el Instagram o la ficha de Google: `;
  if (n) return `Hola Sitiazo, quiero que me armen un demo de la web de ${n}. Este es el Instagram o la ficha de Google: `;
  return "Hola Sitiazo, quiero que me armen un demo de mi web. Este es el Instagram o la ficha de Google de mi negocio: ";
}

export const linkDemo = (contexto: Contexto = {}) => linkWhatsApp(mensajeDemo(contexto));
