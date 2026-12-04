export const API_URL = 'https://api.spacexdata.com/v5/launches';

export async function obtenerLanzamientos(id = '') {
  const respuesta = await fetch(id ? `${API_URL}/${id}` : API_URL, { signal: AbortSignal.timeout(12000) });
  if (!respuesta.ok) throw new Error(`La API de SpaceX respondió HTTP ${respuesta.status}.`);
  const datos = await respuesta.json();
  // No dejamos llegar al render una respuesta incompatible: eso rompía el map.
  if (id ? !datos?.id || !datos?.name : !Array.isArray(datos)) {
    throw new Error('La API de SpaceX devolvió una respuesta inválida.');
  }
  return datos;
}
