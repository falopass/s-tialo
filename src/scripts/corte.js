/* La primera vista termina justo entre dos bloques: busca el último borde que cabe en la pantalla y entrega
   lo que sobra en una variable CSS, que cada portada reparte arriba. Sin este guion la portada funciona igual.
   Cada regla: [variable, bloques que no se pueden partir, media query, papeles cuyo comienzo tampoco se parte]. */
(function () {
  var reglas = JSON.parse(document.currentScript.getAttribute("data-corte")), raiz = document.documentElement, antes = "";
  function pantalla() {
    var i = document.createElement("i");
    i.style.cssText = "position:absolute;top:0;width:0;height:100svh;visibility:hidden";
    document.body.appendChild(i);
    var alto = i.getBoundingClientRect().height;
    i.remove();
    return alto || innerHeight;
  }
  function caja(e, hasta) { return [e.getBoundingClientRect().top + scrollY, (hasta || e).getBoundingClientRect().bottom + scrollY, e]; }
  function todos(s) { return s ? [].slice.call(document.querySelectorAll(s)) : []; }
  function corta() {
    var V = pantalla();
    antes = innerWidth + "x" + V;
    reglas.forEach(function (r) { raiz.style.setProperty(r[0], "0px"); });
    reglas.forEach(function (r) {
      if (r[2] && !matchMedia(r[2]).matches) return;
      var bloques = todos(r[1]).map(function (e) { return caja(e); })
        .concat(todos(r[3]).map(function (e) { return caja(e, e.querySelector("li, p, h2") || e); }))
        .filter(function (c) { return c[1] - c[0] > 1; });
      var linea = V, primero = null, suma = 0;
      for (;;) {
        var parte = bloques.filter(function (c) { return c[0] < linea - 0.5 && c[1] > linea + 0.5; }).sort(function (a, b) { return a[0] - b[0]; })[0];
        if (!parte) break;
        linea = parte[0];
        primero = parte[2];
      }
      if (!primero || V - linea > V * 0.45) return;
      raiz.style.setProperty(r[0] + "-n", Math.max(1, bloques.filter(function (c) { return c[1] <= linea + 0.5; }).length));
      for (var k = 0; k < 16 && Math.abs(V - linea) > 0.3; k++) {
        var previa = linea;
        suma += V - linea;
        raiz.style.setProperty(r[0], suma.toFixed(2) + "px");
        linea = caja(primero)[0];
        if (Math.abs(linea - previa) < 0.05) { raiz.style.setProperty(r[0], "0px"); return; }
      }
    });
  }
  function quieta() { return scrollY < 2 && !/^(INPUT|SELECT)$/.test((document.activeElement || {}).tagName); }
  corta();
  if (document.fonts) document.fonts.ready.then(function () { if (quieta()) corta(); });
  addEventListener("resize", function () { if (quieta() && innerWidth + "x" + pantalla() !== antes) corta(); });
})();
