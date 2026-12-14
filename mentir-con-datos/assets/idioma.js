/* Selector de idioma ES / EN. Lleva a la otra versión de la clase y conserva dónde estabas:
   en modo lectura, el módulo (las secciones tienen el mismo id en las dos versiones); en modo charla, la diapositiva.
   Publicada: …/mentir-con-datos/ (castellano) y …/mentir-con-datos/en/ (inglés).
   En la compu: mentir-con-datos.html y mentir-con-datos-en.html, uno al lado del otro. */
(function () {
  var EN = window.LABO_EN;
  function destino() {
    var ruta = location.pathname;
    if (EN) { return /mentir-con-datos-en\.html$/.test(ruta) ? ruta.replace(/mentir-con-datos-en\.html$/, 'mentir-con-datos.html') : '../'; }
    return /mentir-con-datos\.html$/.test(ruta) ? ruta.replace(/mentir-con-datos\.html$/, 'mentir-con-datos-en.html') : 'en/';
  }
  function seccionActual() {
    var mejor = null;
    document.querySelectorAll('main section.level2[id], main section.level1[id]').forEach(function (s) {
      if (s.getBoundingClientRect().top < window.innerHeight * 0.35) { mejor = s.id; }
    });
    return mejor;
  }
  function ir(e) {
    e.preventDefault();
    var url = destino(), charla = document.body.classList.contains('charla') && window.LaboCharla;
    if (charla) { url += '?modo=charla&diapo=' + (window.LaboCharla.actual() + 1); }
    else { var s = seccionActual(); if (s) { url += '#' + s; } }
    location.href = url;
  }
  function armar() {
    var nav = document.createElement('nav');
    nav.className = 'idioma-toggle';
    nav.setAttribute('aria-label', EN ? 'Language' : 'Idioma');
    [['es', 'ES', 'Ver la clase en castellano'], ['en', 'EN', 'See the class in English']].forEach(function (o) {
      var actual = (o[0] === 'en') === !!EN;
      var a = document.createElement(actual ? 'span' : 'a');
      a.textContent = o[1];
      a.setAttribute('lang', o[0]);
      a.title = o[2];
      if (actual) { a.setAttribute('aria-current', 'true'); }
      else { a.href = destino(); a.addEventListener('click', ir); }
      nav.appendChild(a);
    });
    document.body.appendChild(nav);
  }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', armar); } else { armar(); }
})();
