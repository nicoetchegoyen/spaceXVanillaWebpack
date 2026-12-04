const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
// Importamos el módulo del navegador desde texto para mantener CommonJS en Webpack.
const modulo = import('data:text/javascript;base64,' + fs.readFileSync(path.join(__dirname, '../src/views.js')).toString('base64'));
test('resuelve inicio, detalle, acerca de y rutas inválidas', async () => {
  const { ruta } = await modulo;
  assert.equal(ruta('#/').vista, 'inicio');
  assert.equal(ruta('#/about').vista, 'acerca');
  assert.equal(ruta('#/5eb87d42ffd86e000604b384').vista, 'detalle');
  assert.equal(ruta('#/no-existe').vista, 'invalida');
  assert.equal(ruta('#/b8741d6a-bf47-44eb-b740-f091b5fd3c62?pagina=2').pagina, 2);
  assert.equal(ruta('#/?pagina=-1').vista, 'invalida');
  assert.equal(ruta('#/?pagina=1.2').vista, 'invalida');
});
test('muestra datos faltantes y fallas sin romper la vista', async () => {
  const { detalle } = await modulo;
  const html = detalle({ name: 'Prueba', failures: null });
  assert.match(html, /No hay fallas registradas/);
  assert.match(html, /Imagen no disponible/);
  assert.match(html, /No hay detalles disponibles/);
  const fallo = detalle({ name: 'Vuelo', failures: [{ reason: 'motor', time: 0 }] });
  assert.match(fallo, /motor · a los 0 segundos/);
});
test('escapa texto externo y evita URLs de imagen inseguras', async () => {
  const { detalle } = await modulo;
  const html = detalle({ name: '<script>alert(1)</script>', links: { patch: { small: 'javascript:alert(1)' } } });
  assert.ok(!html.includes('<script>'));
  assert.ok(!html.includes('javascript:'));
});

test('conserva la página al abrir y volver del detalle; no confunde estado desconocido con éxito', async () => {
  const { inicio, detalle, paginacion } = await modulo;
  assert.match(inicio([{ id: 'abc', name: 'Prueba' }], 2), /abc\?pagina=2/);
  assert.match(detalle({ name: 'Prueba', source: 'll2', success: false, status: 'Launch Failure' }, 2), /#\/\?pagina=2/);
  assert.match(detalle({ name: 'Prueba', source: 'll2', success: false, status: 'Launch Failure' }), /Estado: Launch Failure/);
  assert.ok(!paginacion(1, 2, 48).includes('pagina=0'));
  assert.ok(!paginacion(2, 2, 48).includes('pagina=3'));
});
