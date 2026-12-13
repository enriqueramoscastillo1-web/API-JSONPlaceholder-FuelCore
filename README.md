# FuelCore · Estación KikeCorp

Aplicación web para consultar la bitácora de una estación de servicio y registrar ventas en ocho bombas simuladas. Desde Inicio, el operador puede comparar los ingresos y galones vendidos durante el día por tipo de combustible.

**Enrique Ramos** · Kodigo · Proyecto individual de React y JSONPlaceholder

[Abrir FuelCore](https://api-json-placeholder-fuel-core.vercel.app/) · [Instalación](docs/INSTALACION.md) · [Pruebas](docs/PRUEBAS.md) · [Defensa](docs/DEFENSA.md)

![Inicio con resumen por combustible](docs/capturas/inicio.png)

*Capturas de una ejecución local con datos simulados. El historial de producción depende de la sesión.*

## Recorrido por la aplicación

| Vista | Ruta | Funciones |
| --- | --- | --- |
| Inicio | `/` | Consultar indicadores diarios y acceder a usuarios, publicaciones y ventas. |
| Usuarios | `/usuarios` | Ver nombre, correo y empresa de cada colaborador. |
| Detalle | `/usuarios/:id` | Consultar publicaciones del colaborador o un aviso si no tiene entradas. |
| Publicaciones | `/publicaciones` | Buscar por título, crear, editar y eliminar entradas de la bitácora. |
| Ventas | `/ventas` | Seleccionar bomba, combustible, colaborador, turno y pago. Registrar, editar y eliminar ventas propias. |

## Una venta de principio a fin

1. Elegí la bomba 2 y gasolina superior a $3.85 por galón.
2. Escribí 10 galones. El importe calculado es **$38.50**. Si ingresás $20 en dólares, el volumen cambia a **5.1948 galones**.
3. Completá los datos del turno y guardá. Revisá el historial y el resumen de Inicio.

![Selección de bomba y formulario de venta](docs/capturas/ventas.png)

**Cómo leer el tablero.** Con el historial vacío, FuelCore presenta 12 ejemplos de solo lectura. Al guardar la primera venta propia, el resumen usa exclusivamente el historial personal. El día se calcula con la hora de El Salvador. Si solo hay ventas de días anteriores, el total de hoy es cero.

## Bitácora y consumo de JSONPlaceholder

Axios consulta [usuarios](https://jsonplaceholder.typicode.com/users) y [publicaciones](https://jsonplaceholder.typicode.com/posts) en paralelo. FuelCore conserva los identificadores para relacionar autores y entradas. Asigna nombres en español y presenta una publicación inicial por usuario con textos preparados para la estación.

![Bitácora con búsqueda y controles de edición](docs/capturas/bitacora.png)

| Operación | Implementación |
| --- | --- |
| Consultar | GET /users y GET /posts cargan los datos iniciales. |
| Crear | POST /posts simula el alta. La aplicación asigna un identificador local único. |
| Editar o eliminar una entrada original | PUT /posts/:id o DELETE /posts/:id y actualización del estado. |
| Modificar una entrada nueva | React actualiza el estado local porque el identificador nuevo solo existe en la aplicación. |

JSONPlaceholder simula las escrituras. Al recargar, la bitácora vuelve a sus entradas iniciales. Las ventas se conservan por separado en Supabase o en el navegador.

## Ejecución rápida en PowerShell

Con Git, Node.js y pnpm instalados, ejecutá estos comandos para obtener una copia nueva.

```powershell
git clone https://github.com/enriqueramoscastillo1-web/API-JSONPlaceholder-FuelCore.git
Set-Location API-JSONPlaceholder-FuelCore
pnpm.cmd install
pnpm.cmd dev
```

Abrí la URL indicada por Vite. Las ventas funcionan en modo local sin configurar Supabase. Usuarios y publicaciones requieren internet.

## Guía del código

| Archivo | Responsabilidad |
| --- | --- |
| [main.jsx](src/main.jsx) | React Router, carga con useEffect, estado compartido con useState y resumen diario. |
| [Publicaciones.jsx](src/Publicaciones.jsx) | Usuarios, detalle, búsqueda y formulario reutilizable con React Hook Form. |
| [Ventas.jsx](src/Ventas.jsx) | Bombas, precios, conversión, ejemplos e historial. |
| [api.js](src/api.js) | Axios, sesión de Supabase y persistencia de ventas. |
| [style.css](src/style.css) | Estilos propios sobre Bootstrap. Los iconos provienen de Lucide React. |

[Diseño de interfaz](DESIGN.md) · [Reglas de desarrollo](AGENTS.md) · [Repositorio](https://github.com/enriqueramoscastillo1-web/API-JSONPlaceholder-FuelCore)
