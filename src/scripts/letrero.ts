/* El letrero de la portada: elegir rubro y comuna arma las planchas. Sin esto, el formulario va por GET. */
import { cae, empuja, rotula } from "./colgar.ts";
import { conPanel } from "./elige.ts";

/** `v`: vecinas de cada comuna, como posiciones en la lista. `n`: rubro → comuna → cantidad. */
interface Datos {
  v: number[][];
  n: Record<string, Record<string, number>>;
}

const f = document.querySelector<HTMLFormElement>("form.letrero-form");
if (f) {
  const D = JSON.parse(document.getElementById("conteos")?.textContent ?? "") as Datos;
  const $ = <T extends HTMLElement = HTMLElement>(s: string) => f.querySelector<T>(s) as T;
  const rubro = $<HTMLSelectElement>("[name=rubro]");
  const comuna = $<HTMLSelectElement>("[name=comuna]");
  /** Las comunas en el orden de la lista; sus nombres salen de ahí mismo. */
  const comunas = [...comuna.options].filter((o) => o.value);
  const nombres = new Map(comunas.map((o) => [o.value, o.text]));
  const vecinas = new Map(comunas.map((o, i) => [o.value, (D.v[i] ?? []).map((j) => comunas[j]?.value ?? "")]));
  const boton = $<HTMLButtonElement>(".timbre");
  const aviso = $("[role=status]");
  const pidiendo = new Set<string>();

  const nombreRubro = () => rubro.selectedOptions[0]?.text ?? "";
  const nombreComuna = () => nombres.get(comuna.value) ?? "Todo Chile";
  /** Negocios del rubro elegido en una comuna; sin comuna, en todo Chile. */
  const cuantos = (c: string) => {
    const tienen = D.n[rubro.value];
    return tienen && (c ? (tienen[c] ?? 0) : Object.values(tienen).reduce((a, b) => a + b, 0));
  };
  const nombraRubro = conPanel(rubro, { titulo: "Elige un rubro", busca: "Busca un rubro", cantidad: (o) => Number(o.dataset.n) });
  const nombraComuna = conPanel(comuna, { titulo: "Elige una comuna", busca: "Busca una comuna o región", cantidad: (o) => cuantos(o.value) });
  const rotulos = () => {
    rotula($(".rubro .rotulo"), nombreRubro());
    rotula($(".comuna .rotulo"), nombreComuna());
    nombraRubro(nombreRubro());
    nombraComuna(nombreComuna());
  };
  const caen = (cual: "rubro" | "comuna") =>
    (cual === "rubro" ? [".rubro", ".comuna", ".numero"] : [".comuna", ".numero"]).forEach((s, i) => cae($(s), i));

  /** La lista de comunas solo ofrece las que tienen el rubro. Sin sus datos, las ofrece todas. */
  const filtra = () => {
    const tienen = D.n[rubro.value];
    const era = comuna.value;
    for (const o of comunas) o.hidden = o.disabled = !!tienen && !tienen[o.value];
    for (const g of comuna.querySelectorAll("optgroup")) g.hidden = [...g.querySelectorAll("option")].every((o) => o.disabled);
    comuna.value = !tienen || tienen[era] ? era : "";
  };

  const pide = (r: string, cual: "rubro" | "comuna") => {
    filtra();
    rotulos();
    $(".numero b").textContent = "…";
    $(".numero small").textContent = "negocios";
    $(".pasa").classList.add("vacia");
    boton.textContent = "Ver los negocios";
    boton.setAttribute("aria-disabled", "true");
    caen(cual);
    if (pidiendo.has(r)) return;
    pidiendo.add(r);
    fetch(`/api/letrero/${r}.json`)
      .then((res) => (res.ok ? (res.json() as Promise<Record<string, number>>) : Promise.reject(new Error(String(res.status)))))
      .then((tienen) => {
        D.n[r] = tienen;
        if (rubro.value !== r) return;
        boton.removeAttribute("aria-disabled");
        filtra();
        arma();
      })
      // Sin las cantidades, el timbre vuelve a enviar el formulario y decide el servidor.
      .catch(() => {
        if (rubro.value === r) boton.removeAttribute("aria-disabled");
      })
      .finally(() => pidiendo.delete(r));
  };

  /** Sin `cual` solo cambian la cantidad y las comunas: las planchas ya cayeron al elegir. */
  const arma = (cual?: "rubro" | "comuna") => {
    const r = rubro.value;
    const tienen = D.n[r];
    if (!tienen) return pide(r, cual ?? "rubro");
    boton.removeAttribute("aria-disabled");
    if (cual === "rubro") filtra();
    const c = comuna.value;
    const n = cuantos(c) ?? 0;
    const texto = n.toLocaleString("es-CL");
    rotulos();
    $(".numero b").textContent = texto;
    $(".numero small").textContent = n === 1 ? "negocio" : "negocios";
    const cerca = vecinas.get(c) ?? [];
    const otras = Object.keys(tienen)
      .filter((k) => k !== c && nombres.has(k))
      .sort((a, b) => Number(cerca.includes(b)) - Number(cerca.includes(a)) || (tienen[b] ?? 0) - (tienen[a] ?? 0))
      .slice(0, 8);
    // Vacía se esconde sin soltar su sitio: la página no salta.
    $(".pasa").classList.toggle("vacia", !otras.length);
    $(".pasa ul").replaceChildren(
      ...otras.map((k) => {
        const li = document.createElement("li");
        const a = document.createElement("a");
        const b = document.createElement("b");
        a.className = "chica";
        a.href = `/${r}/${k}/`;
        a.dataset.comuna = k;
        a.append(`${nombres.get(k)} `);
        b.textContent = String(tienen[k]);
        a.append(b);
        li.append(a);
        return li;
      }),
    );
    $(".pasa ul").scrollLeft = 0;
    boton.textContent = n === 1 ? "Ver el negocio" : `Ver los ${texto} negocios`;
    aviso.textContent = `${nombreRubro()} en ${c ? nombreComuna() : "todo Chile"}: ${texto}`;
    if (cual) caen(cual);
  };

  rubro.addEventListener("change", () => arma("rubro"));
  comuna.addEventListener("change", () => arma("comuna"));
  f.addEventListener("click", (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>("a.chica");
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
    e.preventDefault();
    comuna.value = a.dataset.comuna ?? "";
    arma("comuna");
  });
  f.addEventListener("submit", (e) => {
    if (boton.hasAttribute("aria-disabled")) e.preventDefault();
  });
  filtra();
  // Al volver atrás, el navegador puede restaurar las listas: el letrero tiene que decir lo mismo.
  addEventListener("pageshow", () => {
    if (!rubro.selectedOptions[0]?.defaultSelected || !comuna.selectedOptions[0]?.defaultSelected) arma("rubro");
  });
  setTimeout(() => f.querySelectorAll<HTMLElement>(".colgada").forEach((el, i) => empuja(el, i % 2 ? -34 : 42)), 350);
}

/* En celular el muro parte recortado; el botón muestra el resto. */
const mas = document.querySelector<HTMLButtonElement>(".muro .mas");
if (mas) {
  const s = mas.closest<HTMLElement>(".muro") as HTMLElement;
  s.classList.add("corto");
  mas.hidden = false;
  mas.addEventListener("click", () => {
    s.classList.remove("corto");
    mas.hidden = true;
    s.querySelector<HTMLElement>("li:nth-child(23) a")?.focus();
  });
}
