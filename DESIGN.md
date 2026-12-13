# Diseño de FuelCore

[Volver al README](README.md)

El operador necesita identificar la bomba, confirmar el combustible y comprobar el importe antes de guardar. Quien revisa el turno necesita comparar ingresos y volumen por producto. Ventas concentra el registro e Inicio presenta los totales diarios.

| Elemento | Criterio de diseño |
| --- | --- |
| Navegación | Mantener visibles Inicio, Usuarios, Publicaciones y Ventas. Abrir el detalle desde el colaborador. |
| Encabezado | Azul oscuro `#0F172A` para dar contraste al título de la estación. |
| Acciones | Verde `#10B981` como acento. Diferenciar la eliminación con rojo y texto explícito. |
| Superficies | Tarjetas blancas sobre fondo `#F4F7FA` para agrupar datos relacionados. |
| Bombas | Ocho botones numerados. Conservar el indicador visual y el atributo aria-pressed de selección. |
| Cantidades | Mostrar dólares con dos decimales y conservar hasta cuatro decimales en la conversión de volumen. |

## Criterios para revisar la interfaz

- Al cambiar de combustible, conservar el último dato ingresado y recalcular el otro campo.
- Separar los ejemplos del historial personal para evitar que inflen los ingresos del día.
- Informar cuando una búsqueda no devuelve resultados o falla una consulta.
- Usar la cuadrícula de Bootstrap para reorganizar las columnas en pantallas pequeñas.

Compará [Inicio](docs/capturas/inicio.png) y [Ventas](docs/capturas/ventas.png) con la interfaz actual. Probá el teclado y verificá que a 360 px de ancho los controles sigan legibles sin desplazamiento horizontal.
