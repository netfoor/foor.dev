// Va en <head> y sin defer: pone el tema antes de pintar para que no parpadee.
(function () {
  var h = document.documentElement, q = new URLSearchParams(location.search);
  var lee = function (k) { try { return q.get(k) || sessionStorage.getItem('p-' + k) || (k === 'tema' && localStorage.getItem('tema')); } catch (e) { return q.get(k); } };
  var tema = lee('tema');
  if (tema === 'claro' || tema === 'oscuro') h.dataset.tema = tema;
  // Estaciones del hemisferio norte, como en Japón.
  var m = new Date().getMonth();
  h.dataset.auto = m >= 2 && m <= 4 ? 'primavera' : m >= 5 && m <= 7 ? 'verano' : m >= 8 && m <= 10 ? 'otono' : 'invierno';
  h.dataset.estacion = lee('estacion') || h.dataset.auto;
  var base = { personaje: 'ajolote', iconos: 'limpio', titulos: 'sobrio', enlaces: 'chips' };
  for (var k in base) h.dataset[k] = lee(k) || base[k];
})();
