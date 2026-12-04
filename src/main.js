import './styles.css';
import './ajustes.css';
import { obtenerLanzamientos, obtenerOriginal } from './api.js';
import { ruta, inicio, detalle, escapar, paginacion } from './views.js';
import ejemplo from './ejemplo.json';

const contenido = document.getElementById('content');
contenido.tabIndex = -1;
document.querySelector('.skip').addEventListener('click', evento => {
  evento.preventDefault();
  contenido.focus();
});
const practica = new URLSearchParams(location.search).get('practica') === '1';
const original = new URLSearchParams(location.search).get('api') === 'original';
const consultar = original ? obtenerOriginal : obtenerLanzamientos;
const fuente = document.getElementById('fuente');
fuente.hidden = practica;
fuente.innerHTML = original
  ? 'Fuente: API original de la consigna (actualmente con fallos de conexión). <a href="/">Usar Launch Library 2</a>'
  : 'Fuente: <a href="https://thespacedevs.com/llapi" target="_blank" rel="noreferrer">Launch Library 2 · The Space Devs</a>. Datos reales de SpaceX. <a href="?api=original#/">Probar la API original</a>';
let renderActual = 0;
if (practica) {
  const aviso = document.getElementById('aviso');
  aviso.hidden = false;
  aviso.innerHTML = 'Modo de práctica: ejemplo histórico local de la documentación. No es una consulta a la API. <a href="/">Volver a la API real</a>';
}

async function renderizar() {
  // Si el usuario cambia rápido de ruta, la respuesta anterior no pisa la nueva vista.
  const numero = ++renderActual;
  contenido.setAttribute('aria-busy', 'false');
  const actual = ruta(location.hash);
  if (actual.vista === 'acerca') {
    contenido.innerHTML = '<h2>Acerca de este trabajo</h2><p>SPA realizada con Vanilla JavaScript, Webpack, Babel y CSS. Inicio muestra una grilla de misiones y cada imagen abre el detalle de un vuelo.</p><p>Se usa Launch Library 2, filtrada por SpaceX, porque la API de la consigna devuelve HTTP 522. El nombre del proveedor se indica en la página. La opción «Probar la API original» conserva la integración de 2024.</p><p>El número de vuelo corresponde al contador de intentos de SpaceX que informa LL2; puede diferir de la numeración del proveedor anterior. Los datos recibidos se conservan durante una hora en esta pestaña para respetar su límite gratuito de 15 consultas por hora/IP.</p><a href="#/">Volver al inicio</a>';
    return;
  }
  if (actual.vista === 'invalida') {
    contenido.innerHTML = '<h1>Página no encontrada</h1><a href="#/">Volver al inicio</a>';
    return;
  }
  contenido.innerHTML = '<p role="status" class="estado">Cargando lanzamientos…</p>';
  contenido.setAttribute('aria-busy', 'true');
  try {
    const datos = practica ? (actual.id ? ejemplo.find(item => item.id === actual.id) : { lanzamientos: ejemplo, pagina: 1, paginas: 1, total: ejemplo.length }) : await consultar(actual.id, actual.pagina);
    if (numero !== renderActual) return;
    if (!datos) throw new Error('No se encontró ese lanzamiento.');
    contenido.innerHTML = actual.vista === 'inicio' ? inicio(datos.lanzamientos, datos.pagina) + paginacion(datos.pagina, datos.paginas, datos.total) : detalle(datos, actual.pagina);
    window.scrollTo(0, 0);
    // También ofrecemos texto si un servidor externo deja de alojar una imagen.
    contenido.querySelectorAll('img').forEach(img => img.addEventListener('error', () => {
      const reemplazo = document.createElement('div');
      reemplazo.className = 'sin-imagen';
      reemplazo.textContent = 'Imagen no disponible';
      img.replaceWith(reemplazo);
    }));
  } catch (error) {
    if (numero !== renderActual) return;
    const mensaje = ['TimeoutError', 'AbortError', 'TypeError'].includes(error.name) ? `No pudimos conectar con ${original ? 'la API original' : 'Launch Library 2'}. El servicio puede estar temporalmente fuera de línea.` : error.message;
    contenido.innerHTML = `<section class="estado" role="alert"><h1>No pudimos cargar los lanzamientos</h1><p>${escapar(mensaje)}</p><button id="reintentar">Reintentar</button><p><a href="?practica=1#/">Ver el ejemplo local de práctica</a></p><p>El ejemplo local no reemplaza la integración con la API solicitada.</p></section>`;
    document.getElementById('reintentar').addEventListener('click', renderizar);
  } finally {
    if (numero === renderActual) contenido.setAttribute('aria-busy', 'false');
  }
}

// Una sola suscripción por evento: el código anterior ejecutaba cada consulta dos veces.
window.addEventListener('hashchange', renderizar);
renderizar();
