// Va en <head> y sin defer: pone el tema antes de pintar para que no parpadee.
(function () {
  var h = document.documentElement, g = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var q = new URLSearchParams(location.search);
  var tema = q.get('tema') || g('tema');
  if (tema === 'claro' || tema === 'oscuro') h.dataset.tema = tema;
  h.dataset.noche = q.get('noche') || g('noche') || 'negro';
  // Estaciones del hemisferio norte, como en Japón.
  var m = new Date().getMonth();
  var auto = m >= 2 && m <= 4 ? 'primavera' : m >= 5 && m <= 7 ? 'verano' : m >= 8 && m <= 10 ? 'otono' : 'invierno';
  h.dataset.estacion = q.get('estacion') || auto;
  h.dataset.personaje = q.get('personaje') || 'nuevo';
  h.dataset.nivel = q.get('nivel') || 'si';
})();
