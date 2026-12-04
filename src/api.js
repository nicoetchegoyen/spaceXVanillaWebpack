export const API_ORIGINAL = 'https://api.spacexdata.com/v5/launches';
export const API_URL = 'https://ll.thespacedevs.com/2.3.0/launches/';
export const POR_PAGINA = 24;
const DURACION_CACHE = 60 * 60 * 1000;
const memoria = new Map();

// LL2 permite 15 consultas por hora/IP. Guardamos sólo los datos que usa la SPA.
function leerCache(clave) {
  try {
    const guardado = memoria.get(clave) || JSON.parse(sessionStorage.getItem(`tp3-ll2-${clave}`));
    if (guardado && Date.now() - guardado.fecha < DURACION_CACHE) return guardado.datos;
  } catch { /* Si el navegador impide almacenar, la consulta sigue funcionando. */ }
  return null;
}
function guardarCache(clave, datos) {
  const guardado = { fecha: Date.now(), datos };
  memoria.set(clave, guardado);
  try { sessionStorage.setItem(`tp3-ll2-${clave}`, JSON.stringify(guardado)); } catch { /* Caché en memoria disponible. */ }
}
async function consultar(url) {
  const respuesta = await fetch(url, { signal: AbortSignal.timeout(30000) });
  if (respuesta.status === 429) throw new Error('Se alcanzó el límite de consultas de Launch Library 2. Esperá hasta que se renueve el cupo de esta hora.');
  if (!respuesta.ok) throw new Error(`La API respondió HTTP ${respuesta.status}.`);
  return respuesta.json();
}

// El resto del programa conserva los nombres de campos usados por la consigna.
export function adaptarLanzamiento(item) {
  if (!item?.id || !item.name || item.launch_service_provider?.id !== 121) {
    throw new Error('La API no devolvió un lanzamiento válido de SpaceX.');
  }
  const causa = typeof item.failreason === 'string' ? item.failreason.trim() : '';
  return {
    id: item.id,
    name: item.name,
    links: { patch: { small: item.image?.thumbnail_url || item.image?.image_url || null } },
    image_credit: item.image?.credit || null,
    image_license: item.image?.license?.name || null,
    details: item.mission?.description || null,
    flight_number: Number.isInteger(item.agency_launch_attempt_count) && item.agency_launch_attempt_count > 0 ? item.agency_launch_attempt_count : null,
    date_utc: item.net || null,
    failures: causa ? [{ reason: causa }] : [],
    status: item.status?.name || 'Sin información',
    success: item.status?.id === 3,
    source: 'll2',
  };
}

export async function obtenerLanzamientos(id = '', pagina = 1) {
  const clave = id ? `detalle-${id}` : `pagina-${pagina}`;
  const guardado = leerCache(clave);
  if (guardado) return guardado;
  if (id) {
    const item = adaptarLanzamiento(await consultar(`${API_URL}${encodeURIComponent(id)}/`));
    guardarCache(clave, item);
    return item;
  }
  const parametros = new URLSearchParams({ lsp__id: '121', mode: 'normal', ordering: 'net', limit: String(POR_PAGINA), offset: String((pagina - 1) * POR_PAGINA) });
  const datos = await consultar(`${API_URL}?${parametros}`);
  if (!Array.isArray(datos.results) || !Number.isInteger(datos.count) || datos.count < 0) {
    throw new Error('Launch Library 2 devolvió una lista inválida.');
  }
  const lanzamientos = datos.results.map(adaptarLanzamiento);
  const resultado = { lanzamientos, total: datos.count, pagina, paginas: Math.max(1, Math.ceil(datos.count / POR_PAGINA)) };
  if (pagina > resultado.paginas) throw new Error('Esa página no existe en el listado de lanzamientos.');
  guardarCache(clave, resultado);
  // El listado ya contiene el detalle: abrir una tarjeta no gasta otra consulta.
  lanzamientos.forEach(item => guardarCache(`detalle-${item.id}`, item));
  return resultado;
}

// ?api=original conserva la integración exacta solicitada en 2024, sin reemplazo automático.
export async function obtenerOriginal(id = '') {
  const datos = await consultar(id ? `${API_ORIGINAL}/${encodeURIComponent(id)}` : API_ORIGINAL);
  if (id) {
    if (!datos?.id || !datos.name) throw new Error('La API original devolvió un detalle inválido.');
    return datos;
  }
  if (!Array.isArray(datos)) throw new Error('La API original devolvió una lista inválida.');
  return { lanzamientos: datos, total: datos.length, pagina: 1, paginas: 1 };
}
