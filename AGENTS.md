# Guía de desarrollo de FuelCore

Estas instrucciones aplican al repositorio completo. Mantené un proyecto individual de React que un estudiante pueda explicar y modificar.

## Antes de editar

- Leé [README.md](README.md) y [DESIGN.md](DESIGN.md). Identificá el componente responsable del cambio.
- Usá pnpm y conservá el archivo de bloqueo. En PowerShell ejecutá `pnpm.cmd dev`.
- Mantené las cuatro vistas de Kodigo y el módulo adicional de ventas. Preservá las rutas existentes.

## Al implementar cambios

- Conservá GET /users y GET /posts. Respetá la relación entre los identificadores de usuario y autor al adaptar textos.
- Reutilizá el formulario de publicaciones. Validá título, contenido y autor antes de enviar.
- Centralizá la comunicación externa en src/api.js. Separá la bitácora en memoria de las ventas persistentes.
- Conservá la seguridad por propietario y la distinción entre ejemplos y ventas propias. Documentá las migraciones SQL.
- Usá etiquetas en español y controles accesibles. Aprovechá las librerías instaladas antes de agregar dependencias.

## Antes de publicar

1. Ejecutá `pnpm.cmd run build` y las [pruebas manuales](docs/PRUEBAS.md) relacionadas con el cambio.
2. Revisá `git status --short` y `git diff --cached`. Excluí credenciales, archivos privados de entorno, node_modules, dist y respaldos ZIP.
3. Actualizá la documentación si cambian las rutas, variables, cálculos o ejemplos. Indicá qué pruebas quedaron pendientes.
