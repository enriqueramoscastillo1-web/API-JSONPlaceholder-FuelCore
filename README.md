# FuelCore · Estación La Garita

Aplicación académica React para consultar usuarios, administrar publicaciones de JSONPlaceholder y registrar ventas ficticias. No controla dispensadores. Los precios son de ejemplo.

## Ejecutar con PowerShell en la carpeta del proyecto

Usá Node 22.12 o superior y pnpm. Ejecutá cada línea por separado.

~~~powershell
pnpm.cmd install
pnpm.cmd run build
pnpm.cmd dev
~~~

La primera instala las dependencias, la segunda crea dist para producción y la tercera abre el servidor local. Abrí la dirección Local que muestre Vite. Ctrl+C detiene el servidor.

## Cómo explicar el código

1. src/main.jsx monta React. BrowserRouter y Routes eligen la vista según la URL. useEffect carga los datos al iniciar y useState guarda lo que se muestra. App comparte esos datos mediante props. Inicio suma las ventas del día del navegador con reduce.
2. src/api.js configura Axios y la conexión de ventas. Promise.all en main consulta usuarios y publicaciones al mismo tiempo. Si falla una petición inicial se ofrece reintentar.
3. src/Publicaciones.jsx muestra tarjetas con map. useParams obtiene el ID de /usuarios/1 y filter conserva las publicaciones de ese usuario. El mismo componente sirve para ambos listados. React Hook Form valida el usuario y trim rechaza texto que solo tiene espacios.
4. En cambiar, POST crea, PUT actualiza y DELETE elimina. El estado se actualiza tras la respuesta. JSONPlaceholder simula las escrituras. Las publicaciones nuevas reciben un identificador local único y se editan o eliminan en memoria. Al recargar vuelven los datos originales. Los textos de la API son genéricos.
5. src/Ventas.jsx guarda la selección de bomba, combustible y galones en un objeto de estado. Cada cambio recalcula precio por galones y redondea el total a centavos. El formulario envía el registro a cambiarVenta.
6. src/style.css complementa las clases de Bootstrap. vercel.json devuelve index.html al abrir una ruta interna directamente.

## Supabase

En un proyecto de demostración nuevo, abrí SQL Editor y ejecutá ventas.sql una sola vez. En Authentication habilitá el inicio de sesión anónimo (Anonymous Sign-Ins). Copiá Project URL y la clave pública publishable desde Connect. Nunca uses una clave secret o service_role.

En PowerShell, desde la raíz, ejecutá lo siguiente y pegá los dos valores cuando se soliciten.

~~~powershell
$url = Read-Host "Project URL"
$key = Read-Host "Publishable key"
@("VITE_SUPABASE_URL=$url","VITE_SUPABASE_KEY=$key") | Set-Content -Encoding ascii .env.local
pnpm.cmd dev
~~~

Ventas debe mostrar Supabase. Registrá una venta y verificá la fila en Table Editor. RLS restringe cada historial a su sesión anónima. Otro navegador o borrar la sesión da un historial distinto. Sin ambas variables se usa almacenamiento local, sin migración automática. Usá solo datos de prueba.

## Publicación

Creá un repositorio público vacío en GitHub sin README. En la raíz de la copia nueva, con el servidor detenido y Git configurado, ejecutá lo siguiente.

~~~powershell
git init
git add .
git status --short
~~~

Comprobá que no aparezcan .env.local, node_modules ni dist. .env.example solo contiene nombres vacíos.

~~~powershell
git commit -m "FuelCore - Usuarios, publicaciones y ventas"
git branch -M main
$repo = Read-Host "Pegá la URL HTTPS de tu repositorio vacío"
git remote add origin $repo
git push -u origin main
~~~

En Vercel importá el repositorio con el perfil Vite. Agregá las mismas dos variables de Supabase antes de desplegar. Si las agregás después, volvé a desplegar.

## Prueba de entrega

- Abrí la URL pública en incógnito. Revisá Inicio, Usuarios, empresa, correo y Ver publicaciones. Recargá el detalle.
- Buscá un título inexistente. Verificá el mensaje vacío. Probá guardar solo espacios.
- Creá una publicación. Editá y eliminá una original para mostrar PUT y DELETE en Red de las herramientas del navegador.
- En Ventas seleccioná bomba 2, Superior, colaborador y 10 galones. Debe dar $38.50. Guardá y recargá.
- Revisá la consola, acceso al repositorio y enlaces públicos. En Moodle agregá ambos enlaces, guardá y enviá la tarea.
