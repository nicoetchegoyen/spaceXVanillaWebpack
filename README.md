# TP3 Â· SPA SpaceX

[Sitio publicado](https://helpful-muffin-03377a.netlify.app/)

Trabajo de ProgramaciÃ³n Avanzada 2024 realizado con Vanilla JavaScript, Webpack, Babel y CSS. El repositorio conserva su historial y ahora incluye el cÃ³digo fuente y la configuraciÃ³n necesaria para reproducir la compilaciÃ³n.

## Funcionalidad

- Inicio: grilla de imÃ¡genes y nombres de misiones (`name`, como indica el ejemplo de la consigna).
- Cada imagen abre una ruta con el detalle de la misiÃ³n.
- Detalle: imagen, fallas, descripciÃ³n, nÃºmero de vuelo, fecha y hora UTC.
- NavegaciÃ³n con hash, atrÃ¡s/adelante, rutas invÃ¡lidas y estados de carga/error.
- Manejo de imÃ¡genes, detalles y fallas ausentes. No se inventan datos.

## Ejecutar

Node 24 recomendado.

```sh
npm ci
npm run dev
npm test
npm run build
```

Netlify compila con `npm run build` y publica `dist` segÃºn `netlify.toml`. No hay tokens ni variables secretas.

## API y disponibilidad

Se consulta la direcciÃ³n exacta de la consigna: `https://api.spacexdata.com/v5/launches`, y `/:id` para el detalle. [DocumentaciÃ³n del proveedor](https://github.com/r-spacex/SpaceX-API/blob/master/docs/launches/v5/all.md).

El 04/12/2026 las pruebas de conexiÃ³n terminaron por tiempo de espera. El [repositorio de la API](https://github.com/r-spacex/SpaceX-API) fue archivado por su propietario. Mientras el proveedor no responda, **no puede verificarse la integraciÃ³n real ni considerarse sustituida por datos locales**. El sitio muestra un error recuperable en lugar de quedar en blanco.

Para recorrer la interfaz de manera explÃ­cita se ofrece `?practica=1#/`. Usa Ãºnicamente un ejemplo histÃ³rico CRS-20, adaptado de la documentaciÃ³n enlazada, con un aviso permanente. Nunca se activa automÃ¡ticamente ni se presenta como respuesta actual de la API.

## CÃ³digo

`src/api.js` consulta y valida la respuesta. `src/views.js` construye las vistas y resuelve las rutas. `src/main.js` conecta eventos, consultas y renderizado. `src/styles.css` define la presentaciÃ³n. `webpack.config.cjs` configura la compilaciÃ³n y Babel.
