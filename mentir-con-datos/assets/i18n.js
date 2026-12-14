/* Idioma de la página. La versión en inglés (index-en.qmd) se renderiza con lang: en y los interactivos
   eligen sus textos con tr('castellano', 'English'). En inglés los números van con punto decimal y coma de miles. */
window.LABO_EN = (document.documentElement.getAttribute('lang') || '').slice(0, 2) === 'en';
window.tr = function (es, en) { return window.LABO_EN ? en : es; };
window.LABO_MESES = window.LABO_EN
  ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  : ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
// Decimal según el idioma: "3,65" en castellano, "3.65" en inglés
window.laboDec = function (s) { return window.LABO_EN ? s : s.replace('.', ','); };
// Miles según el idioma: "1.390.000" en castellano, "1,390,000" en inglés
window.laboMiles = function (s) { return s.replace(/\B(?=(\d{3})+(?!\d))/g, window.LABO_EN ? ',' : '.'); };
