/* Planchas colgadas: cada una es un péndulo con caída. Un solo requestAnimationFrame, parado al asentarse. */
import { letras, parte } from "../lib/plancha.ts";

interface Pendulo {
  y: number;
  vy: number;
  a: number;
  va: number;
  lado: number;
  despierta: boolean;
}

const quieto = matchMedia("(prefers-reduced-motion: reduce)");
const planchas = new Map<HTMLElement, Pendulo>();
let cuadro = 0;
let antes = 0;

const paso = (t: number) => {
  const dt = Math.min(0.032, (t - antes) / 1000 || 0.016);
  antes = t;
  let viva = false;
  for (const [el, p] of planchas) {
    if (!p.despierta) continue;
    if (p.y || p.vy) {
      p.vy += 5200 * dt;
      p.y += p.vy * dt;
      if (p.y > 0) {
        p.y = 0;
        if (Math.abs(p.vy) > 260) {
          p.vy *= -0.24;
          p.va += p.lado * 120;
          p.lado *= -0.7;
        } else p.vy = 0;
      }
    }
    p.va += (-210 * p.a - 9.5 * p.va) * dt;
    p.a += p.va * dt;
    if (!p.y && !p.vy && Math.abs(p.a) < 0.07 && Math.abs(p.va) < 1.2) {
      p.a = p.va = 0;
      p.despierta = false;
      el.style.transform = "";
      continue;
    }
    viva = true;
    el.style.transform = `translateY(${p.y.toFixed(1)}px) rotate(${Math.max(-9, Math.min(9, p.a)).toFixed(2)}deg)`;
  }
  cuadro = viva && !document.hidden ? requestAnimationFrame(paso) : 0;
};

const despierta = (p: Pendulo) => {
  p.despierta = true;
  if (!cuadro) {
    antes = performance.now();
    cuadro = requestAnimationFrame(paso);
  }
};

const cuelga = (el: HTMLElement) => {
  let p = planchas.get(el);
  if (!p) {
    p = { y: 0, vy: 0, a: 0, va: 0, lado: planchas.size % 2 ? -1 : 1, despierta: false };
    planchas.set(el, p);
  }
  return p;
};

export const empuja = (el: HTMLElement, fuerza: number) => {
  if (quieto.matches) return;
  const p = cuelga(el);
  p.va += fuerza;
  despierta(p);
};

/** La plancha nueva cae desde arriba del vidrio hasta sus ganchos. */
export const cae = (el: HTMLElement, orden = 0) => {
  if (quieto.matches) return;
  const p = cuelga(el);
  p.y = -(el.offsetTop + el.offsetHeight + 60) - orden * 90;
  p.vy = 0;
  p.a = 0;
  p.va = 0;
  p.lado = orden % 2 ? -1 : 1;
  el.style.transform = `translateY(${p.y}px)`;
  despierta(p);
};

/** Escribe un nombre en su rótulo, partido igual que en el servidor. */
export const rotula = (el: HTMLElement, nombre: string) => {
  const lineas = parte(nombre);
  el.style.setProperty("--n", String(letras(lineas)));
  // El espacio entre líneas no se ve, pero quien lee el texto recibe el nombre separado.
  el.replaceChildren(...lineas.flatMap((x, i) => [...(i ? [" "] : []), Object.assign(document.createElement("span"), { textContent: x })]));
};

document.addEventListener("visibilitychange", () => {
  if (document.hidden) return;
  for (const p of planchas.values())
    if (p.despierta) {
      despierta(p);
      break;
    }
});
quieto.addEventListener("change", () => {
  for (const [el, p] of planchas) {
    p.y = p.vy = p.a = p.va = 0;
    p.despierta = false;
    el.style.transform = "";
  }
});

/* Pasar el dedo o el puntero rápido hace bailar las planchas. */
const vidrio = document.querySelector<HTMLElement>(".parabrisas");
if (vidrio) {
  let x = 0;
  let t = 0;
  vidrio.addEventListener(
    "pointermove",
    (e) => {
      const v = t && e.timeStamp - t < 80 ? (e.clientX - x) / Math.max(8, e.timeStamp - t) : 0;
      x = e.clientX;
      t = e.timeStamp;
      if (Math.abs(v) < 0.5) return;
      for (const el of vidrio.querySelectorAll<HTMLElement>(".colgada")) {
        const c = el.getBoundingClientRect();
        if (x > c.left - 40 && x < c.right + 40) empuja(el, Math.max(-9, Math.min(9, -v * 3)));
      }
    },
    { passive: true },
  );
}
