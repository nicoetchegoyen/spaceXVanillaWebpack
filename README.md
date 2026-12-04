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

## API real y cambio respecto de la consigna

La consigna indica `https://api.spacexdata.com/v5/launches`. El 04/12/2026 se verificó fuera del programa que ese servicio devuelve **HTTP 522 de Cloudflare** después de unos 20 segundos. Su repositorio está archivado. [Documentación original](https://github.com/r-spacex/SpaceX-API/blob/master/docs/launches/v5/all.md).

Para poder usar la SPA se integró **Launch Library 2 de The Space Devs**, con consultas reales desde el navegador, sin token. Se usa el entorno de producción `ll.thespacedevs.com`, no el entorno de desarrollo con datos limitados. El proveedor aparece identificado en la página.

Endpoint: `https://ll.thespacedevs.com/2.3.0/launches/`. El filtro `lsp__id=121` selecciona SpaceX. `mode=normal` incluye los datos necesarios. `ordering=net` ordena por fecha; `limit=24` y `offset` permiten recorrer el listado sin descargarlo entero. Puede contener vuelos históricos y programados; el detalle muestra el estado que informa el proveedor.

### Correspondencia de datos

| Dato pedido | Campo de Launch Library 2 | Uso en la SPA |
| --- | --- | --- |
| Nombre | `name` | Nombre del cohete y la misión en cada tarjeta |
| Imagen | `image.thumbnail_url` / `image.image_url` | Foto del vehículo/lanzamiento que proporciona LL2; no necesariamente el parche del proveedor anterior |
| Fallas | `failreason`, `status` | Causa informada y estado. Un dato ausente no se interpreta como éxito |
| Detalles | `mission.description` | Descripción de la misión |
| Número de vuelo | `agency_launch_attempt_count` | Número del intento de lanzamiento de SpaceX informado por LL2 |
| Fecha y hora | `net` | Fecha en UTC, con formato de 24 horas |

`adaptarLanzamiento` convierte estos campos al formato usado por las vistas. No calcula el número de vuelo a partir del índice de la lista. La numeración de intentos de LL2 puede diferir de `flight_number` del servicio de 2024.

Se mantienen Vanilla JS, Webpack, Babel, CSS, la grilla y las rutas de detalle. **La URL, el formato de la respuesta, los identificadores y la numeración del proveedor cambian.** Esta adaptación permite demostrar el comportamiento solicitado con una API operativa, pero debe informarse al docente y confirmar que acepta la sustitución; no se afirma cumplimiento literal de la URL original.

### Límites y comprobación

LL2 permite 15 consultas por hora/IP sin autenticación. Se guardan los datos normalizados durante una hora en `sessionStorage` y memoria. El listado ya incluye los detalles: abrir sus tarjetas no hace otra consulta. Una ruta directa que no esté guardada consulta el endpoint del lanzamiento. Si se alcanza el límite, se muestra un mensaje de error y no se reemplazan los resultados por datos ficticios. [Documentación y límites](https://github.com/TheSpaceDevs/Tutorials/blob/main/faqs/faq_LL2.md).

El acceso principal usa LL2. `?api=original#/` permite probar expresamente la integración original conservada. `?practica=1#/` muestra únicamente un ejemplo histórico local CRS-20 con un aviso permanente. La práctica nunca se activa automáticamente.

## Código

El emblema del ejemplo es la [insignia de NASA para CRS-20, alojada en Wikimedia Commons](https://commons.wikimedia.org/wiki/File:SpaceX_CRS-20_Patch.png). El alojamiento del parche enlazado en la documentación devuelve un aviso de miniatura no disponible.

`src/api.js` consulta y valida la respuesta. `src/views.js` construye las vistas y resuelve las rutas. `src/main.js` conecta eventos, consultas y renderizado. `src/styles.css` define la presentación. `webpack.config.cjs` configura la compilación y Babel.


Actualización visual: se recuperaron los estilos originales de la entrega de 2024. Los ajustes necesarios para pantallas pequeñas, accesibilidad y estados de la API están separados en `src/ajustes.css`.
