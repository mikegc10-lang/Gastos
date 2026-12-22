# Baraja

App para aprender durante 2027 con cuarenta cartas de arte, humanidad, rap, negocios y vínculos. Cada lección pide una postura, ofrece ideas, un reto interactivo, dos argumentos opuestos y un puente con otra ruta. Funciona sin internet y guarda el avance en el teléfono.

- `datos.js`: lecciones y textos
- `modulos.js`: 25 módulos de estudio con práctica, enseñanza y retos
- `saber.js`: historia, hitos, referentes, perspectivas y conceptos de cada tema
- `extra.js`: segundo reto y retroalimentación de cada carta
- `iconos.js`: dibujos de las cartas
- `app.js` y `estilo.css`: la app
- `flujo/`: Flujo, la app de finanzas que antes vivía en la raíz

## Actualizaciones

`version.json` lista la versión y sus archivos. Al cambiar cualquier archivo, sube también un `version.json` con otra `v` (y agrega ahí los archivos nuevos). El service worker baja la versión completa en segundo plano, con reintentos, y solo entonces cambia.
