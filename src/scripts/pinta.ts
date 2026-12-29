/* Pinta tu letrero: la muestra se dibuja mientras se escribe. El color es solo de la muestra: no se guarda. */
import { cae, empuja, rotula } from "./colgar.ts";

const m = document.querySelector<HTMLElement>(".muestra");
if (m) {
  const plancha = m.querySelector<HTMLElement>(".plancha") as HTMLElement;
  const texto = m.querySelector<HTMLElement>(".rotulo") as HTMLElement;
  const bajada = m.querySelector<HTMLElement>(".bajada") as HTMLElement;
  const nombre = document.querySelector<HTMLInputElement>("[data-pinta=nombre]");
  const libre = document.querySelector<HTMLInputElement>("[data-pinta=bajada]");
  nombre?.addEventListener("input", () => {
    rotula(texto, nombre.value.trim().slice(0, 48) || "Tu negocio");
    empuja(plancha, (nombre.value.length % 2 ? 1 : -1) * 16);
  });
  libre?.addEventListener("input", () => {
    bajada.textContent = libre.value.trim() || "Rubro y comuna";
  });
  // En el formulario de alta la bajada sale de las listas de rubro y comuna.
  const listas = [...document.querySelectorAll<HTMLSelectElement>("[data-pinta=lugar]")];
  for (const lista of listas)
    lista.addEventListener("change", () => {
      const partes = listas.flatMap((l) => (l.value ? [l.selectedOptions[0]?.text ?? ""] : []));
      bajada.textContent = partes.join(" en ") || "Rubro y comuna";
    });
  for (const tarro of document.querySelectorAll<HTMLInputElement>("[name=tinta]"))
    tarro.addEventListener("change", () => {
      plancha.className = `plancha colgada ${tarro.value}`;
      cae(plancha);
    });
}
