import './styles.css';
import './ajustes.css';
import { obtenerLanzamientos } from './api.js';
import { ruta, inicio, detalle, escapar } from './views.js';
import ejemplo from './ejemplo.json';

const contenido = document.getElementById('content');
contenido.tabIndex = -1;
document.querySelector('.skip').addEventListener('click', evento => {
  evento.preventDefault();
  contenido.focus();
});
const practica = new URLSearchParams(location.search).get('practica') === '1';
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
    contenido.innerHTML = '<h1>Acerca de este trabajo</h1><p>SPA realizada con Vanilla JavaScript, Webpack, Babel y CSS. Consulta la API comunitaria de SpaceX indicada en la consigna.</p><p>Inicio muestra una grilla de misiones. Cada imagen permite abrir el detalle del vuelo.</p><a href="#/">Volver al inicio</a>';
    return;
  }
  if (actual.vista === 'invalida') {
    contenido.innerHTML = '<h1>Página no encontrada</h1><a href="#/">Volver al inicio</a>';
    return;
  }
  contenido.innerHTML = '<p role="status" class="estado">Cargando lanzamientos…</p>';
  contenido.setAttribute('aria-busy', 'true');
  try {
    const datos = practica ? (actual.id ? ejemplo.find(item => item.id === actual.id) : ejemplo) : await obtenerLanzamientos(actual.id);
    if (numero !== renderActual) return;
    if (!datos) throw new Error('No se encontró ese lanzamiento.');
    contenido.innerHTML = actual.vista === 'inicio' ? inicio(datos) : detalle(datos);
    // También ofrecemos texto si un servidor externo deja de alojar una imagen.
    contenido.querySelectorAll('img').forEach(img => img.addEventListener('error', () => {
      const reemplazo = document.createElement('div');
      reemplazo.className = 'sin-imagen';
      reemplazo.textContent = 'Imagen no disponible';
      img.replaceWith(reemplazo);
    }));
  } catch (error) {
    if (numero !== renderActual) return;
    const mensaje = ['TimeoutError', 'AbortError', 'TypeError'].includes(error.name) ? 'No pudimos conectar con la API de SpaceX. El servicio puede estar temporalmente fuera de línea.' : error.message;
    contenido.innerHTML = `<section class="estado" role="alert"><h1>No pudimos cargar los lanzamientos</h1><p>${escapar(mensaje)}</p><button id="reintentar">Reintentar</button><p><a href="?practica=1#/">Ver el ejemplo local de práctica</a></p><p>El ejemplo local no reemplaza la integración con la API solicitada.</p></section>`;
    document.getElementById('reintentar').addEventListener('click', renderizar);
  } finally {
    if (numero === renderActual) contenido.setAttribute('aria-busy', 'false');
  }
}

// Una sola suscripción por evento: el código anterior ejecutaba cada consulta dos veces.
window.addEventListener('hashchange', renderizar);
renderizar();
