// Escapamos el texto externo antes de colocarlo en una plantilla HTML.
export function escapar(valor) {
  return String(valor ?? '').replace(/[&<>"']/g, caracter => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[caracter]);
}
export function ruta(hash) {
  const partes = hash.replace(/^#/, '').split('/').filter(Boolean);
  if (partes.length === 0) return { vista: 'inicio' };
  if (partes.length === 1 && partes[0] === 'about') return { vista: 'acerca' };
  if (partes.length === 1 && /^[a-f0-9]{24}$/i.test(partes[0])) return { vista: 'detalle', id: partes[0] };
  return { vista: 'invalida' };
}
function imagen(lanzamiento) {
  const url = lanzamiento.links?.patch?.small;
  // Sólo permitimos imágenes HTTPS; si no hay parche, mostramos un reemplazo textual.
  return typeof url === 'string' && url.startsWith('https://')
    ? `<img src="${escapar(url)}" alt="Emblema de ${escapar(lanzamiento.name)}" loading="lazy">`
    : '<div class="sin-imagen">Imagen no disponible</div>';
}
export function inicio(lanzamientos) {
  return `<h2 class="titulo-pagina">Lanzamientos</h2>
    ${lanzamientos.length ? `<div class="Launches">${lanzamientos.map(item => `<article class="Launches-item"><a href="#/${escapar(item.id)}">${imagen(item)}<h2>${escapar(item.name)}</h2></a></article>`).join('')}</div>` : '<p>No hay lanzamientos disponibles.</p>'}`;
}
export function detalle(item) {
  const fallas = Array.isArray(item.failures) ? item.failures : [];
  const fecha = new Date(item.date_utc);
  return `<a class="volver" href="#/">← Volver a las misiones</a><div class="Launches-inner"><article class="Launches-card">${imagen(item)}<h2>${escapar(item.name)}</h2></article><article class="Launches-card informacion">
    <h2>Información del vuelo</h2><dl><dt>Número de vuelo</dt><dd>${escapar(item.flight_number ?? 'Sin información')}</dd>
    <dt>Fecha y hora de despegue</dt><dd>${Number.isNaN(fecha.getTime()) ? 'Sin información' : `<time datetime="${escapar(item.date_utc)}">${escapar(fecha.toLocaleString('es-AR', { timeZone: 'UTC' }))} (UTC)</time>`}</dd></dl>
    <h2>Detalles</h2><p>${escapar(item.details || 'No hay detalles disponibles.')}</p>
    <h2>Fallas</h2>${fallas.length ? `<ul>${fallas.map(falla => `<li>${escapar(falla.reason || 'Causa no informada')}${falla.time == null ? '' : ` · a los ${escapar(falla.time)} segundos`}</li>`).join('')}</ul>` : '<p>No hay fallas registradas.</p>'}</article></div>`;
}
