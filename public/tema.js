// Va en <head> y sin defer: pone tema y estación antes de pintar para que no parpadee.
(function () {
  var h = document.documentElement, q = new URLSearchParams(location.search);
  var lee = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var tema = lee('tema');
  if (tema === 'claro' || tema === 'oscuro') h.dataset.tema = tema;
  // Estaciones del hemisferio norte, como en Japón. Para revisar otra: ?estacion=otono
  var m = new Date().getMonth(), pedida = q.get('estacion');
  h.dataset.auto = m >= 2 && m <= 4 ? 'primavera' : m >= 5 && m <= 7 ? 'verano' : m >= 8 && m <= 10 ? 'otono' : 'invierno';
  h.dataset.estacion = ['primavera', 'verano', 'otono', 'invierno'].indexOf(pedida) < 0 ? h.dataset.auto : pedida;
  h.dataset.quieto = lee('quieto') || (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'si' : 'no');
})();
