/* Módulo 15a · Doble eje. Salarios y dólar en un gráfico con dos ejes Y: moviendo el eje derecho, el alumno
   decide quién "gana". La versión honesta pone las dos series en base 100 sobre un solo eje. */
Labo.registrar('doble-eje', function (raiz, p) {
  var L = Labo, C = L.C;
  var meses = window.LABO_MESES;
  var datos = p.datos.map(function (d) { return { fecha: new Date(d.fecha + 'T00:00:00'), salarios: d.salarios, dolar: d.dolar }; });
  function mes(f) { return meses[f.getMonth()] + ' ' + String(f.getFullYear()).slice(2); }
  var sMin = d3.min(datos, function (d) { return d.salarios; }), sMax = d3.max(datos, function (d) { return d.salarios; });
  var dMin = d3.min(datos, function (d) { return d.dolar; }), dMax = d3.max(datos, function (d) { return d.dolar; });
  var izq = [sMin * 0.9, sMax * 1.04];
  var der = [Math.floor(dMin * 0.9 / 50) * 50, Math.ceil(dMax * 1.05 / 50) * 50];
  var modo = 'doble', base = 0;

  var controles = L.el('div', { 'class': 'demo-controles' });
  var extra = L.el('div', { 'class': 'demo-controles' });
  var lienzo = L.el('div', { 'class': 'demo-lienzo' });
  var lectura = L.el('div', { 'class': 'demo-lectura' });
  raiz.appendChild(controles); raiz.appendChild(extra); raiz.appendChild(lienzo); raiz.appendChild(lectura);
  L.opciones(controles, {
    rotulo: tr('Gráfico', 'Chart'), valor: modo,
    items: [{ valor: 'doble', texto: tr('Dos ejes', 'Two axes') }, { valor: 'base100', texto: tr('Base 100, un eje', 'Base 100, one axis') }],
    alCambiar: function (v) { modo = v; armarExtra(); redibujar(); }
  });
  var leyenda = L.el('div', { 'class': 'leyenda' }, [
    L.el('span', { 'class': 'ley-item' }, [L.el('i', { 'class': 'linea', style: 'background:' + C.azul }), tr('Salarios registrados (índice)', 'Registered wages (index)')]),
    L.el('span', { 'class': 'ley-item' }, [L.el('i', { 'class': 'linea', style: 'background:' + C.dorado }), tr('Dólar oficial ($)', 'Official dollar ($)')])
  ]);
  raiz.insertBefore(leyenda, lienzo);
  var chip = L.el('span', { 'class': 'estado' }), conclusion = L.el('span', { 'class': 'v' });
  lectura.appendChild(chip);
  lectura.appendChild(L.el('div', { 'class': 'kpi' }, [L.el('span', { 'class': 'k', text: tr('Lo que parece', 'What it looks like') }), conclusion]));

  var piso = Math.max(0, Math.floor(dMin * 0.2 / 50) * 50), techo = Math.ceil(dMax * 2.2 / 100) * 100;
  function armarExtra() {
    extra.textContent = '';
    if (modo === 'doble') {
      var cMin = L.rango(extra, { rotulo: tr('Eje del dólar: desde', 'Dollar axis: from'), min: piso, max: Math.floor(dMin), paso: 10, valor: der[0], formato: function (v) { return '$' + L.num(v, 0); }, alCambiar: function (v) { der[0] = v; redibujar(); } });
      var cMax = L.rango(extra, { rotulo: tr('hasta', 'to'), min: Math.ceil(dMax), max: techo, paso: 10, valor: der[1], formato: function (v) { return '$' + L.num(v, 0); }, alCambiar: function (v) { der[1] = v; redibujar(); } });
      var pres = L.el('div', { 'class': 'control seg' });
      extra.appendChild(pres);
      L.boton(pres, tr('Que ganen los salarios', 'Make wages win'), function () { cMin.fijar(piso); cMax.fijar(techo); }, 'sec');
      L.boton(pres, tr('Que gane el dólar', 'Make the dollar win'), function () { cMin.fijar(Math.floor(dMin / 10) * 10); cMax.fijar(Math.ceil(dMax / 10) * 10); }, 'sec');
    } else {
      L.rango(extra, { rotulo: 'Mes base (= 100)', min: 0, max: datos.length - 2, paso: 1, valor: base, formato: function (i) { return mes(datos[i].fecha); }, alCambiar: function (v) { base = v; redibujar(); } });
    }
  }
  armarExtra();

  var ancho = 640;
  function dibujar(w) {
    ancho = w;
    var g;
    var fin = datos[datos.length - 1];
    if (modo === 'doble') {
      var t = function (v) { return izq[0] + (v - der[0]) / (der[1] - der[0]) * (izq[1] - izq[0]); };
      var inv = function (y) { return der[0] + (y - izq[0]) / (izq[1] - izq[0]) * (der[1] - der[0]); };
      g = L.plot({
        width: w, height: L.alto(raiz, Math.max(260, Math.min(360, w * 0.5))), marginLeft: 50, marginRight: 64, marginBottom: 32,
        x: { label: null, tickFormat: mes, ticks: 6 },
        y: { domain: izq, axis: null },
        marks: [
          Plot.gridY({ stroke: C.grilla, strokeOpacity: 1 }),
          Plot.axisY({ anchor: 'left', label: tr('Salarios (índice)', 'Wages (index)'), labelAnchor: 'top', labelArrow: 'none', color: C.azul, tickFormat: function (v) { return L.num(v, 0); } }),
          Plot.axisY(d3.ticks(der[0], der[1], 5).map(t), { anchor: 'right', label: tr('Dólar ($)', 'Dollar ($)'), labelAnchor: 'top', labelArrow: 'none', color: C.dorado, tickFormat: function (v) { return '$' + L.num(inv(v), 0); } }),
          Plot.lineY(datos, { x: 'fecha', y: 'salarios', stroke: C.azul, strokeWidth: 2.2 }),
          Plot.lineY(datos, { x: 'fecha', y: function (d) { return t(d.dolar); }, stroke: C.dorado, strokeWidth: 2.2 }),
          Plot.tip(datos, Plot.pointerX({ x: 'fecha', y: 'salarios', title: function (d) { return mes(d.fecha) + tr(' · salarios ', ' · wages ') + L.num(d.salarios, 0) + tr(' · dólar $', ' · dollar $') + L.num(d.dolar, 0); } }))
        ]
      });
      var arriba = fin.salarios > t(fin.dolar);
      L.estado(chip, 'trampa', tr('Dos ejes: el cruce lo decide quien arma el gráfico', 'Two axes: whoever builds the chart decides the crossing'));
      conclusion.textContent = arriba ? tr('«Los salarios le ganan al dólar»', '«Wages beat the dollar»') : tr('«El dólar le gana a los salarios»', '«The dollar beats wages»');
      raiz.setAttribute('data-gana', arriba ? 'salarios' : 'dolar');
    } else {
      var b = datos[base];
      var serie = datos.slice(base).map(function (d) { return { fecha: d.fecha, salarios: 100 * d.salarios / b.salarios, dolar: 100 * d.dolar / b.dolar }; });
      var f = serie[serie.length - 1];
      g = L.plot({
        width: w, height: L.alto(raiz, Math.max(260, Math.min(360, w * 0.5))), marginLeft: 50, marginRight: 110, marginBottom: 32,
        x: { label: null, tickFormat: mes, ticks: 6 },
        y: { label: tr('Índice (', 'Index (') + mes(b.fecha) + ' = 100)', labelAnchor: 'top', labelArrow: 'none', grid: true, tickFormat: function (v) { return L.num(v, 0); } },
        marks: [
          Plot.ruleY([100], { stroke: C.eje }),
          Plot.lineY(serie, { x: 'fecha', y: 'salarios', stroke: C.azul, strokeWidth: 2.2 }),
          Plot.lineY(serie, { x: 'fecha', y: 'dolar', stroke: C.dorado, strokeWidth: 2.2 }),
          Plot.text([f], { x: 'fecha', y: 'salarios', text: function (d) { return tr('Salarios ', 'Wages ') + L.num(d.salarios, 0); }, dx: 6, textAnchor: 'start', fill: C.tinta, fontWeight: 600 }),
          Plot.text([f], { x: 'fecha', y: 'dolar', text: function (d) { return tr('Dólar ', 'Dollar ') + L.num(d.dolar, 0); }, dx: 6, textAnchor: 'start', fill: C.tinta, fontWeight: 600 }),
          Plot.tip(serie, Plot.pointerX({ x: 'fecha', y: 'salarios', title: function (d) { return mes(d.fecha) + tr(' · salarios ', ' · wages ') + L.num(d.salarios, 0) + tr(' · dólar ', ' · dollar ') + L.num(d.dolar, 0); } }))
        ]
      });
      var gana = f.salarios > f.dolar;
      L.estado(chip, 'honesto', tr('Un solo eje, las dos series desde el mismo punto', 'A single axis, both series from the same starting point'));
      conclusion.textContent = tr('Desde ', 'Since ') + mes(b.fecha) + tr(': salarios ', ': wages ') + (f.salarios >= 100 ? '+' : '') + L.num(f.salarios - 100, 0) + tr('%, dólar ', '%, dollar ') + (f.dolar >= 100 ? '+' : '') + L.num(f.dolar - 100, 0) + '%. ' + (gana ? tr('Ganan los salarios.', 'Wages win.') : tr('Gana el dólar.', 'The dollar wins.'));
      raiz.setAttribute('data-gana', gana ? 'salarios' : 'dolar');
    }
    lienzo.textContent = '';
    lienzo.appendChild(g);
  }
  function redibujar() { dibujar(ancho); }
  L.responsivo(lienzo, function (w) { ancho = w; redibujar(); });
  L.tabla(raiz, datos, [
    { titulo: tr('Mes', 'Month'), valor: function (d) { return mes(d.fecha); } },
    { titulo: tr('Índice de salarios registrados', 'Registered wage index'), valor: function (d) { return L.num(d.salarios, 1); }, num: true },
    { titulo: tr('Dólar oficial (promedio, $)', 'Official dollar (average, $)'), valor: function (d) { return L.num(d.dolar, 1); }, num: true }
  ]);
});
