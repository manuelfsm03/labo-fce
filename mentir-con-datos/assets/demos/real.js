/* Módulo 6b · Nominal vs real. El mismo salario en pesos corrientes y deflactado por el IPC. */
Labo.registrar('real', function (raiz, p) {
  var L = Labo, C = L.C;
  var meses = window.LABO_MESES;
  var datos = p.datos.map(function (d) { return { fecha: new Date(d.fecha + 'T00:00:00'), salarios: d.salarios, ipc: d.ipc }; });
  var b = datos[0];
  datos.forEach(function (d) { d.nominal = 100 * d.salarios / b.salarios; d.real = 100 * (d.salarios / d.ipc) / (b.salarios / b.ipc); });
  function mes(f) { return meses[f.getMonth()] + ' ' + String(f.getFullYear()).slice(2); }
  var modo = 'nominal';
  var controles = L.el('div', { 'class': 'demo-controles' });
  var lienzo = L.el('div', { 'class': 'demo-lienzo' });
  var lectura = L.el('div', { 'class': 'demo-lectura' });
  raiz.appendChild(controles); raiz.appendChild(lienzo); raiz.appendChild(lectura);
  L.opciones(controles, {
    rotulo: tr('Salarios', 'Wages'), valor: modo,
    items: [{ valor: 'nominal', texto: tr('Nominales (pesos de cada mes)', 'Nominal (each month\'s pesos)') }, { valor: 'real', texto: tr('Reales (descontando la inflación)', 'Real (adjusted for inflation)') }],
    alCambiar: function (v) { modo = v; dibujar(); }
  });
  var chip = L.el('span', { 'class': 'estado' }), titular = L.el('span', { 'class': 'v' });
  lectura.appendChild(chip);
  lectura.appendChild(L.el('div', { 'class': 'kpi' }, [L.el('span', { 'class': 'k', text: tr('Lo que dice el gráfico', 'What the chart says') }), titular]));
  var ancho = 640;
  function dibujar() {
    var campo = modo, fin = datos[datos.length - 1];
    var lo = d3.min(datos, function (d) { return d[campo]; });
    var g = L.plot({
      width: ancho, height: L.alto(raiz, Math.max(250, Math.min(340, ancho * 0.48))), marginLeft: 46, marginRight: 70, marginBottom: 32,
      x: { label: null, tickFormat: mes, ticks: 6 },
      y: { label: tr('Índice (', 'Index (') + mes(b.fecha) + ' = 100)', labelAnchor: 'top', labelArrow: 'none', grid: true, domain: modo === 'nominal' ? [0, 450] : [Math.floor(lo / 10) * 10 - 5, 125], tickFormat: function (v) { return L.num(v, 0); } },
      marks: [
        Plot.ruleY([100], { stroke: C.eje }),
        Plot.lineY(datos, { x: 'fecha', y: campo, stroke: modo === 'nominal' ? C.azul : C.verde, strokeWidth: 2.2 }),
        Plot.dot([fin], { x: 'fecha', y: campo, r: 4.5, fill: modo === 'nominal' ? C.azul : C.verde, stroke: C.papel, strokeWidth: 2 }),
        Plot.text([fin], { x: 'fecha', y: campo, text: function (d) { return L.num(d[campo], 0); }, dx: 8, textAnchor: 'start', fontWeight: 600, fill: C.tinta }),
        Plot.tip(datos, Plot.pointerX({ x: 'fecha', y: campo, title: function (d) { return mes(d.fecha) + tr(' · nominal ', ' · nominal ') + L.num(d.nominal, 0) + tr(' · real ', ' · real ') + L.num(d.real, 1); } }))
      ]
    });
    lienzo.textContent = '';
    lienzo.appendChild(g);
    var minReal = d3.least(datos, function (d) { return d.real; });
    if (modo === 'nominal') {
      L.estado(chip, 'trampa', tr('En pesos de cada mes, con inflación', 'In each month\'s pesos, with inflation'));
      titular.textContent = tr('«Los salarios subieron ', '«Wages rose ') + L.num(fin.nominal - 100, 0) + tr('% desde ', '% since ') + mes(b.fecha) + '»';
    } else {
      L.estado(chip, 'honesto', tr('Descontada la inflación: poder de compra', 'Adjusted for inflation: purchasing power'));
      titular.textContent = tr('En poder de compra: ', 'In purchasing power: ') + (fin.real >= 100 ? '+' : '−') + L.num(Math.abs(fin.real - 100), 1) + tr('% desde ', '% since ') + mes(b.fecha) + tr(' (llegó a caer ', ' (it fell as much as ') + L.num(100 - minReal.real, 0) + tr('% en ', '% in ') + mes(minReal.fecha) + ').';
    }
    raiz.setAttribute('data-modo', modo);
  }
  L.responsivo(lienzo, function (w) { ancho = w; dibujar(); });
  L.tabla(raiz, datos, [
    { titulo: tr('Mes', 'Month'), valor: function (d) { return mes(d.fecha); } },
    { titulo: tr('Salario nominal (', 'Nominal wage (') + mes(b.fecha) + ' = 100)', valor: function (d) { return L.num(d.nominal, 1); }, num: true },
    { titulo: tr('Salario real (', 'Real wage (') + mes(b.fecha) + ' = 100)', valor: function (d) { return L.num(d.real, 1); }, num: true }
  ]);
});
