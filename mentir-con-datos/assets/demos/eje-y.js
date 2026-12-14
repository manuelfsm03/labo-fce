/* Módulo 10 · Eje Y truncado. El alumno mueve dónde arranca el eje y ve cómo cambia la historia.
   Lie factor (Tufte) = efecto mostrado / efecto en los datos = B / (B − y0), con B la barra más baja comparada.
   Opciones: comparar [A, B], y0 inicial, eje (rótulo del eje Y), sufijo de las unidades, columna (nombre de la categoría). */
Labo.registrar('eje-y', function (raiz, p) {
  var L = Labo, C = L.C, datos = p.datos, a = p.comparar[0], b = p.comparar[1];
  var sufijo = p.sufijo || '', dec = p.decimales == null ? 1 : p.decimales;
  function f(v, d) { return L.num(v, d == null ? dec : d) + sufijo; }
  var A = datos.find(function (d) { return d.nombre === a; }).valor;
  var B = datos.find(function (d) { return d.nombre === b; }).valor;
  var minimo = Math.min.apply(null, datos.map(function (d) { return d.valor; }));
  var maximo = Math.max.apply(null, datos.map(function (d) { return d.valor; }));

  var controles = L.el('div', { 'class': 'demo-controles' });
  var lienzo = L.el('div', { 'class': 'demo-lienzo' });
  var lectura = L.el('div', { 'class': 'demo-lectura' });
  raiz.appendChild(controles); raiz.appendChild(lienzo); raiz.appendChild(lectura);

  var chip = L.el('span', { 'class': 'estado' });
  var vGrafico = L.el('span', { 'class': 'v' }), vDatos = L.el('span', { 'class': 'v' }), vLie = L.el('span', { 'class': 'v grande' });
  lectura.appendChild(L.el('div', { 'class': 'lectura-chip' }, [chip]));
  lectura.appendChild(L.el('div', { 'class': 'kpis' }, [
    L.el('div', { 'class': 'kpi' }, [L.el('span', { 'class': 'k', text: tr('En el dibujo', 'In the drawing') }), vGrafico]),
    L.el('div', { 'class': 'kpi' }, [L.el('span', { 'class': 'k', text: tr('En los datos', 'In the data') }), vDatos]),
    L.el('div', { 'class': 'kpi' }, [L.el('span', { 'class': 'k', text: 'Lie factor' }), vLie])
  ]));

  var y0 = p.y0 != null ? p.y0 : 0;
  var tope = Math.floor((minimo - 0.05) * 20 + 1e-9) / 20;
  var ctl = L.rango(controles, {
    rotulo: tr('El eje Y arranca en', 'The Y axis starts at'), min: 0, max: tope, paso: 0.05, valor: y0,
    formato: function (v) { return f(v, 2); },
    alCambiar: function (v) { y0 = v; redibujar(); }
  });
  L.boton(controles, tr('Llevar a cero', 'Take it to zero'), function () { ctl.fijar(0); }, 'sec');

  var ancho = 640;
  function dibujar(w) {
    ancho = w;
    var n = datos.length, ml = 52, mr = 10;
    var banda = (w - ml - mr) / n;
    var inset = Math.max(2, (banda * 0.8 - 26) / 2);
    var grafico = L.plot({
      width: w, height: L.alto(raiz, Math.max(260, Math.min(380, w * 0.5))),
      marginLeft: ml, marginRight: mr, marginBottom: 34,
      x: { domain: datos.map(function (d) { return d.nombre; }), label: null, padding: 0.2, tickSize: 0 },
      y: { domain: [y0, maximo + (maximo - y0) * 0.12], label: p.eje, labelAnchor: 'top', labelArrow: 'none', tickFormat: function (v) { return L.num(v, y0 > 0 ? 2 : 1); }, ticks: 5, grid: true },
      marks: [
        Plot.barY(datos, {
          x: 'nombre', y1: function () { return y0; }, y2: 'valor', insetLeft: inset, insetRight: inset, ry2: 4,
          fill: function (d) { return p.comparar.indexOf(d.nombre) >= 0 ? C.azul : C.gris; },
          title: function (d) { return d.nombre + ': ' + f(d.valor); }, tip: true
        }),
        Plot.text(datos, { x: 'nombre', y: 'valor', dy: -9, text: function (d) { return f(d.valor); }, fill: C.tinta, fontWeight: 600 }),
        Plot.ruleY([y0], { stroke: C.eje })
      ]
    });
    lienzo.textContent = '';
    lienzo.appendChild(grafico);
  }
  function redibujar() {
    dibujar(ancho);
    var veces = (A - y0) / (B - y0), lie = B / (B - y0);
    vGrafico.textContent = a + tr(' se ve ×', ' looks ×') + L.num(veces, 1) + tr(' más alta que ', ' taller than ') + b;
    vDatos.textContent = f(A) + tr(' contra ', ' versus ') + f(B) + ': ×' + L.num(A / B, 2);
    vLie.textContent = L.num(lie, lie < 10 ? 1 : 0);
    if (y0 > 0) { L.estado(chip, 'trampa', tr('Trampa: el eje arranca en ', 'Trick: the axis starts at ') + f(y0, 2)); }
    else { L.estado(chip, 'honesto', tr('Honesto: las barras arrancan en cero', 'Honest: the bars start at zero')); }
    raiz.setAttribute('data-lie', lie.toFixed(3));
  }
  L.responsivo(lienzo, function (w) { ancho = w; redibujar(); });
  L.tabla(raiz, datos, [{ titulo: p.columna || tr('Categoría', 'Category'), valor: 'nombre' }, { titulo: p.eje, valor: function (d) { return f(d.valor); }, num: true }]);
});
