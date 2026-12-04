# TP3 · SPA SpaceX

[Sitio publicado](https://helpful-muffin-03377a.netlify.app/)

Trabajo de Programación Avanzada 2024 realizado con Vanilla JavaScript, Webpack, Babel y CSS. El repositorio conserva su historial y ahora incluye el código fuente y la configuración necesaria para reproducir la compilación.

## Funcionalidad

- Inicio: grilla de imágenes y nombres de misiones (`name`, como indica el ejemplo de la consigna).
- Cada imagen abre una ruta con el detalle de la misión.
- Detalle: imagen, fallas, descripción, número de vuelo, fecha y hora UTC.
- Navegación con hash, atrás/adelante, rutas inválidas y estados de carga/error.
- Manejo de imágenes, detalles y fallas ausentes. No se inventan datos.

## Ejecutar

Node 24 recomendado.

```sh
npm ci
npm run dev
npm test
npm run build
```

Netlify compila con `npm run build` y publica `dist` según `netlify.toml`. No hay tokens ni variables secretas.

## API y disponibilidad

Se consulta la dirección exacta de la consigna: `https://api.spacexdata.com/v5/launches`, y `/:id` para el detalle. [Documentación del proveedor](https://github.com/r-spacex/SpaceX-API/blob/master/docs/launches/v5/all.md).

El 04/12/2026 las pruebas de conexión terminaron por tiempo de espera. El [repositorio de la API](https://github.com/r-spacex/SpaceX-API) fue archivado por su propietario. Mientras el proveedor no responda, **no puede verificarse la integración real ni considerarse sustituida por datos locales**. El sitio muestra un error recuperable en lugar de quedar en blanco.

Para recorrer la interfaz de manera explícita se ofrece `?practica=1#/`. Usa únicamente un ejemplo histórico CRS-20, adaptado de la documentación enlazada, con un aviso permanente. Nunca se activa automáticamente ni se presenta como respuesta actual de la API.

## Código

El emblema del ejemplo es la [insignia de NASA para CRS-20, alojada en Wikimedia Commons](https://commons.wikimedia.org/wiki/File:SpaceX_CRS-20_Patch.png). El alojamiento del parche enlazado en la documentación devuelve un aviso de miniatura no disponible.

`src/api.js` consulta y valida la respuesta. `src/views.js` construye las vistas y resuelve las rutas. `src/main.js` conecta eventos, consultas y renderizado. `src/styles.css` define la presentación. `webpack.config.cjs` configura la compilación y Babel.


Actualización visual: se recuperaron los estilos originales de la entrega de 2024. Los ajustes necesarios para pantallas pequeñas, accesibilidad y estados de la API están separados en `src/ajustes.css`.
