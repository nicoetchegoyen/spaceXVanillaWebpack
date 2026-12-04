// Escapamos el texto externo antes de colocarlo en una plantilla HTML.
export function escapar(valor) {
  return String(valor ?? '').replace(/[&<>"']/g, caracter => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[caracter]);
}
export function ruta(hash) {
  const [camino, busqueda = ''] = hash.replace(/^#/, '').split('?');
  const partes = camino.split('/').filter(Boolean);
  const pagina = Number(new URLSearchParams(busqueda).get('pagina') || 1);
  if (!Number.isInteger(pagina) || pagina < 1 || pagina > 10000) return { vista: 'invalida' };
  if (partes.length === 0) return { vista: 'inicio', pagina };
  if (partes.length === 1 && partes[0] === 'about') return { vista: 'acerca' };
  if (partes.length === 1 && /^(?:[a-f0-9]{24}|[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12})$/i.test(partes[0])) return { vista: 'detalle', id: partes[0], pagina };
  return { vista: 'invalida' };
}
function imagen(lanzamiento) {
  const url = lanzamiento.links?.patch?.small;
  // Sólo permitimos imágenes HTTPS; si no hay parche, mostramos un reemplazo textual.
  return typeof url === 'string' && url.startsWith('https://')
    ? `<img src="${escapar(url)}" alt="Imagen de ${escapar(lanzamiento.name)}" loading="lazy">`
    : '<div class="sin-imagen">Imagen no disponible</div>';
}
export function inicio(lanzamientos, pagina = 1) {
  return `<h2 class="titulo-pagina">Lanzamientos</h2>
    ${lanzamientos.length ? `<div class="Launches">${lanzamientos.map(item => `<article class="Launches-item"><a href="#/${escapar(item.id)}?pagina=${pagina}">${imagen(item)}<h2>${escapar(item.name)}</h2></a></article>`).join('')}</div>` : '<p>No hay lanzamientos disponibles.</p>'}`;
}
export function paginacion(pagina, paginas, total) {
  if (paginas <= 1) return '';
  return `<nav class="paginacion" aria-label="Páginas de lanzamientos">${pagina > 1 ? `<a href="#/?pagina=${pagina - 1}">← Anterior</a>` : '<span>← Anterior</span>'}<p>Página ${pagina} de ${paginas} · ${total} lanzamientos</p>${pagina < paginas ? `<a href="#/?pagina=${pagina + 1}">Siguiente →</a>` : '<span>Siguiente →</span>'}</nav>`;
}
export function detalle(item, pagina = 1) {
  const fallas = Array.isArray(item.failures) ? item.failures : [];
  const fecha = new Date(item.date_utc);
  const sinFallas = item.source === 'll2' && !item.success ? `No hay una causa de falla informada. Estado: ${escapar(item.status)}.` : 'No hay fallas registradas.';
  return `<a class="volver" href="#/?pagina=${pagina}">← Volver a las misiones</a><div class="Launches-inner"><article class="Launches-card">${imagen(item)}<h2>${escapar(item.name)}</h2>${item.image_credit ? `<p class="credito">Imagen: ${escapar(item.image_credit)}${item.image_license ? ` · ${escapar(item.image_license)}` : ''}</p>` : ''}</article><article class="Launches-card informacion">
    <h2>Información del vuelo</h2><dl><dt>Número de vuelo${item.source === 'll2' ? ' (intento de SpaceX)' : ''}</dt><dd>${escapar(item.flight_number ?? 'Sin información')}</dd>
    <dt>Fecha y hora de despegue</dt><dd>${Number.isNaN(fecha.getTime()) ? 'Sin información' : `<time datetime="${escapar(item.date_utc)}">${escapar(fecha.toLocaleString('es-AR', { timeZone: 'UTC', hour12: false }))} (UTC)</time>`}</dd>${item.status ? `<dt>Estado del lanzamiento</dt><dd>${escapar(item.status)}</dd>` : ''}</dl>
    <h2>Detalles</h2><p>${escapar(item.details || 'No hay detalles disponibles.')}</p>
    <h2>Fallas</h2>${fallas.length ? `<ul>${fallas.map(falla => `<li>${escapar(falla.reason || 'Causa no informada')}${falla.time == null ? '' : ` · a los ${escapar(falla.time)} segundos`}</li>`).join('')}</ul>` : `<p>${sinFallas}</p>`}</article></div>`;
}
