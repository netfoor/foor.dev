// Función de CloudFront (cloudfront-js-2.0): idioma de entrada, www, rutas del sitio anterior e index.html.
var DOMINIO = 'foor.dev';
var IDIOMAS = ['es', 'en', 'ja'];

// Rutas del sitio anterior (Next.js), sin el idioma.
var VIEJAS = {
  'login': '',
  'admin': '',
  'skills': 'about/#habilidades',
  'recognitions': 'achievements/',
  'certifications': 'about/#curso',
  'projects/smartwaste-vision-ai-iot-waste-management-system': 'projects/smartwaste-vision/',
  'projects/aws-amplify-retail-store-cloud-based-fullstack-application': 'projects/',
  'projects/autonomous-reinforcement-learning-model-with-aws-deepracer': 'projects/'
};

function ir(ruta, codigo) {
  return {
    statusCode: codigo,
    statusDescription: codigo === 301 ? 'Moved Permanently' : 'Found',
    headers: {
      'location': { value: 'https://' + DOMINIO + ruta },
      'cache-control': { value: codigo === 301 ? 'public, max-age=86400' : 'no-store' }
    }
  };
}

// El idioma preferido del navegador; inglés si no es ninguno de los tres.
function idiomaDe(request) {
  var h = request.headers['accept-language'];
  var mejor = 'en';
  var peso = 0;
  (h ? h.value : '').split(',').forEach(function (parte) {
    var p = parte.trim().split(';');
    var i = p[0].trim().toLowerCase().split('-')[0];
    var q = p[1] ? parseFloat(p[1].replace(/\s*q\s*=\s*/, '')) : 1;
    if (IDIOMAS.indexOf(i) >= 0 && q > peso) { mejor = i; peso = q; }
  });
  return mejor;
}

function vieja(resto) {
  if (Object.prototype.hasOwnProperty.call(VIEJAS, resto)) return VIEJAS[resto];
  var primera = resto.split('/')[0];
  if (['login', 'admin', 'certifications', 'recognitions', 'skills'].indexOf(primera) >= 0) return VIEJAS[primera];
  return null;
}

function handler(event) {
  var request = event.request;
  var uri = request.uri;
  var host = request.headers.host ? request.headers.host.value : '';

  if (uri === '/') return ir('/' + idiomaDe(request) + '/', 302);

  var partes = uri.split('/').filter(function (x) { return x !== ''; });
  var conIdioma = IDIOMAS.indexOf(partes[0]) >= 0;
  var destino = vieja((conIdioma ? partes.slice(1) : partes).join('/'));
  if (destino !== null) return conIdioma ? ir('/' + partes[0] + '/' + destino, 301) : ir('/' + idiomaDe(request) + '/' + destino, 302);

  var ultimo = partes.length ? partes[partes.length - 1] : '';
  var archivo = ultimo.indexOf('.') >= 0;
  var limpia = '/' + partes.join('/') + (archivo || !partes.length ? '' : '/');
  if (host === 'www.' + DOMINIO || uri !== limpia) return ir(limpia, 301);

  if (!archivo) request.uri = uri + 'index.html';
  return request;
}
