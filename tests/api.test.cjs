const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const codigo = fs.readFileSync(path.join(__dirname, '../src/api.js'), 'utf8');
const cargarModulo = etiqueta => import('data:text/javascript;base64,' + Buffer.from(codigo + '\n//' + etiqueta).toString('base64'));
const muestra = {
  id: 'b8741d6a-bf47-44eb-b740-f091b5fd3c62', name: 'Falcon 1 | FalconSAT-2',
  launch_service_provider: { id: 121 }, agency_launch_attempt_count: 1,
  net: '2006-03-24T22:30:00Z', status: { id: 4, name: 'Launch Failure' },
  failreason: 'Engine failure at T+33 seconds', mission: { description: 'FalconSAT-2' },
  image: { thumbnail_url: 'https://example.com/falcon.jpg', credit: 'SpaceX' },
};

test('adapta los campos requeridos sin sustituir el número de vuelo por el índice de la lista', async () => {
  const { adaptarLanzamiento } = await cargarModulo('adaptar');
  const item = adaptarLanzamiento(muestra);
  assert.equal(item.flight_number, 1);
  assert.equal(item.failures[0].reason, muestra.failreason);
  assert.equal(item.date_utc, muestra.net);
  assert.equal(item.links.patch.small, muestra.image.thumbnail_url);
  assert.equal(item.success, false);
  const incompleto = adaptarLanzamiento({ ...muestra, agency_launch_attempt_count: null, failreason: null });
  assert.equal(incompleto.flight_number, null);
  assert.deepEqual(incompleto.failures, []);
  assert.throws(() => adaptarLanzamiento({ ...muestra, launch_service_provider: { id: 1 } }));
});

test('filtra por SpaceX, pagina y reutiliza listado/detalle durante una hora', async () => {
  const { obtenerLanzamientos } = await cargarModulo('cache');
  const real = global.fetch;
  const reloj = Date.now;
  const llamadas = [];
  let hora = 100000000;
  Date.now = () => hora;
  global.fetch = async url => { llamadas.push(url); return Response.json({ count: 48, results: [muestra] }); };
  try {
    const pagina = await obtenerLanzamientos('', 2);
    assert.equal(pagina.paginas, 2);
    assert.equal(new URL(llamadas[0]).searchParams.get('lsp__id'), '121');
    assert.equal(new URL(llamadas[0]).searchParams.get('offset'), '24');
    await obtenerLanzamientos('', 2);
    assert.equal((await obtenerLanzamientos(muestra.id)).name, muestra.name);
    assert.equal(llamadas.length, 1);
    hora += 3600001;
    await obtenerLanzamientos('', 2);
    assert.equal(llamadas.length, 2);
  } finally { global.fetch = real; Date.now = reloj; }
});

test('consulta un detalle directo y controla respuestas inválidas y el límite 429', async () => {
  const { obtenerLanzamientos } = await cargarModulo('errores');
  const real = global.fetch;
  try {
    global.fetch = async url => { assert.ok(url.endsWith('/' + muestra.id + '/')); return Response.json(muestra); };
    assert.equal((await obtenerLanzamientos(muestra.id)).id, muestra.id);
    global.fetch = async () => Response.json({ results: {} });
    await assert.rejects(obtenerLanzamientos('', 3), /lista inválida/);
    global.fetch = async () => new Response('', { status: 429 });
    await assert.rejects(obtenerLanzamientos('', 4), /límite de consultas/);
    global.fetch = async () => new Response('', { status: 522 });
    await assert.rejects(obtenerLanzamientos('', 5), /522/);
  } finally { global.fetch = real; }
});

test('mantiene una consulta independiente a la URL original de la consigna', async () => {
  const { obtenerOriginal, API_ORIGINAL } = await cargarModulo('original');
  const real = global.fetch;
  try {
    global.fetch = async url => { assert.equal(url, API_ORIGINAL); return Response.json([]); };
    assert.deepEqual((await obtenerOriginal()).lanzamientos, []);
  } finally { global.fetch = real; }
});
