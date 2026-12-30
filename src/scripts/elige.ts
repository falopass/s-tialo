/* El panel para elegir rubro o comuna. La lista del navegador no cabía y se abría cortada. Sin esto queda la lista. */
import { normalizar } from "../lib/textos.ts";

interface Opciones {
  titulo: string;
  busca: string;
  /** Negocios de una opción; sin dato, no se muestra. */
  cantidad: (o: HTMLOptionElement) => number | undefined;
}

const d = document.querySelector<HTMLDialogElement>("dialog.elige");
const parte = <T extends HTMLElement>(s: string) => d?.querySelector<T>(s) as T;
const panel = parte<HTMLElement>(".plancha");
const titulo = parte<HTMLElement>("h2");
const etiqueta = parte<HTMLElement>("label > span");
const campo = parte<HTMLInputElement>("input");
const estado = parte<HTMLElement>("[role=status]");
const lista = parte<HTMLElement>(".opciones");
const FLECHAS: Record<string, number> = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
let actual: HTMLSelectElement | undefined;

const botones = () => [...lista.querySelectorAll<HTMLButtonElement>("li:not([hidden]) > button")];

const elegir = (valor: string) => {
  const s = actual;
  d?.close();
  if (!s || s.value === valor) return;
  s.value = valor;
  s.dispatchEvent(new Event("change", { bubbles: true }));
};

const filtra = () => {
  const q = normalizar(campo.value.trim());
  let n = 0;
  for (const grupo of lista.children as HTMLCollectionOf<HTMLElement>) {
    // Al escribir una región se ven todas sus comunas.
    const deGrupo = normalizar(grupo.querySelector("h3")?.textContent ?? "").includes(q);
    let vistas = 0;
    for (const li of grupo.querySelectorAll("li")) {
      li.hidden = !deGrupo && !(li.dataset.nombre ?? "").includes(q);
      vistas += Number(!li.hidden);
    }
    grupo.hidden = !vistas;
    n += vistas;
  }
  estado.textContent = n ? "" : "Nada coincide con lo que escribiste.";
  lista.scrollTop = 0;
};

const fila = (o: HTMLOptionElement, cantidad: Opciones["cantidad"]) => {
  const li = document.createElement("li");
  const b = document.createElement("button");
  const n = cantidad(o);
  li.dataset.nombre = normalizar(o.text);
  b.type = "button";
  b.className = "chica";
  b.value = o.value;
  if (o.selected) b.setAttribute("aria-current", "true");
  b.append(o.text);
  if (n !== undefined) {
    const c = document.createElement("b");
    c.textContent = n.toLocaleString("es-CL");
    b.append(" ", c);
  }
  li.append(b);
  return li;
};

const abre = (s: HTMLSelectElement, op: Opciones) => {
  actual = s;
  titulo.textContent = op.titulo;
  etiqueta.textContent = op.busca;
  campo.value = "";
  lista.replaceChildren(
    ...[...s.children].flatMap((hijo) => {
      const grupo = hijo instanceof HTMLOptGroupElement ? hijo : null;
      // Las opciones sueltas van juntas en un solo grupo, que arma la primera.
      if (!grupo && hijo.previousElementSibling instanceof HTMLOptionElement) return [];
      const sueltas = grupo ? [...grupo.children] : [...s.children].filter((x) => x instanceof HTMLOptionElement);
      const opciones = (sueltas as HTMLOptionElement[]).filter((o) => !o.disabled);
      if (!opciones.length) return [];
      const div = document.createElement("div");
      if (grupo) {
        const h = document.createElement("h3");
        h.textContent = grupo.label;
        div.append(h);
      }
      const ul = document.createElement("ul");
      ul.append(...opciones.map((o) => fila(o, op.cantidad)));
      div.append(ul);
      return [div];
    }),
  );
  filtra();
  panel.style.minHeight = "";
  d?.showModal();
  // Al filtrar, el panel no se encoge bajo la mano.
  panel.style.minHeight = `${panel.offsetHeight}px`;
  const elegida = lista.querySelector<HTMLButtonElement>("[aria-current]");
  elegida?.scrollIntoView({ block: "center" });
  // Con el dedo no se abre el teclado hasta que se toca el buscador.
  (matchMedia("(pointer: fine)").matches ? campo : (elegida ?? titulo)).focus({ preventScroll: true });
};

/** Cambia la lista del navegador por un botón que abre el panel. Devuelve cómo nombrar ese botón. */
export const conPanel = (s: HTMLSelectElement, op: Opciones): ((nombre: string) => void) => {
  if (!d?.showModal) return () => {};
  const b = document.createElement("button");
  b.type = "button";
  b.className = "abre";
  b.setAttribute("aria-haspopup", "dialog");
  b.addEventListener("click", () => abre(s, op));
  s.hidden = true;
  s.after(b);
  const nombra = (nombre: string) => b.setAttribute("aria-label", `${s.getAttribute("aria-label")}: ${nombre}. Cambiar`);
  nombra(s.selectedOptions[0]?.text ?? "");
  return nombra;
};

campo?.addEventListener("input", filtra);
d?.addEventListener("click", (e) => {
  const t = e.target as Element;
  const b = t.closest<HTMLButtonElement>(".opciones button");
  if (b) elegir(b.value);
  else if (t === d || t.closest(".cierra")) d.close();
});
d?.addEventListener("keydown", (e) => {
  const enCampo = e.target === campo;
  if (e.key === "Enter" && enCampo) {
    e.preventDefault();
    const q = normalizar(campo.value.trim());
    const todas = botones();
    const con = (f: (nombre: string) => boolean) => todas.find((b) => f(b.parentElement?.dataset.nombre ?? ""));
    const b = q ? (con((n) => n === q) ?? con((n) => n.startsWith(q)) ?? todas[0]) : undefined;
    if (b) elegir(b.value);
    return;
  }
  const salto = FLECHAS[e.key];
  if (!salto || (enCampo && e.key !== "ArrowDown")) return;
  const todas = botones();
  const i = todas.indexOf(e.target as HTMLButtonElement);
  if (!enCampo && i < 0) return;
  e.preventDefault();
  (todas[i + salto] ?? (i + salto < 0 ? campo : undefined))?.focus();
});
