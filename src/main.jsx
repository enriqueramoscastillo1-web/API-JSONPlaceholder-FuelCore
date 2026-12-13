import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, Link, NavLink } from "react-router-dom";
import { Fuel } from "lucide-react";
import "bootstrap/dist/css/bootstrap.min.css";
import "./style.css";
import { api, leerVentas } from "./api";
import { Usuarios, Publicaciones } from "./Publicaciones";
import Ventas, { ejemplos } from "./Ventas";

function Inicio({ ventas, usuarios, posts }) {
  const fecha = new Intl.DateTimeFormat("es-SV", {
    timeZone: "America/El_Salvador",
  });
  const hoy = fecha.format(new Date());
  // Solo un historial cargado y vacío activa la demostración.
  const demo = ventas?.length === 0;
  const lista = demo
    ? ejemplos
    : ventas?.filter((x) => fecha.format(new Date(x.created_at)) === hoy);
  // Acumular centavos y diezmilésimas de galón sin redondear cada venta a dos decimales.
  function suma(k, filas = lista) {
    if (!filas) return undefined;
    const escala = k === "galones" ? 10000 : 100;
    const unidades = filas.reduce(
      (s, x) => s + Math.round(Number(x[k]) * escala),
      0,
    );
    return (unidades / escala).toFixed(
      escala === 10000 && unidades % 100 !== 0 ? 4 : 2,
    );
  }
  const indicadores = {
    [demo ? "Ventas de ejemplo" : "Ventas de hoy"]: lista
      ? "$" + suma("total")
      : "—",
    [demo ? "Galones de ejemplo" : "Galones de hoy"]: suma("galones") ?? "—",
    Usuarios: usuarios.length,
    Publicaciones: posts.length,
  };
  return (
    <>
      <section>
        <h1>Estación KikeCorp</h1>
        <p>Revisá la bitácora y las ventas del día.</p>
        <Link to="/ventas">Registrar venta →</Link>
      </section>
      {demo && (
        <p className="alert alert-info mt-3">
          Demostración · 12 ventas ficticias en 8 bombas. Al registrar tu
          primera venta, el resumen mostrará únicamente tus datos.
        </p>
      )}
      <div className="grid">
        {Object.entries(indicadores).map(([k, v]) => (
          <article key={k}>
            <small>{k}</small>
            <strong>{v}</strong>
          </article>
        ))}
      </div>
      {lista && (
        <>
          <h2 className="mt-3">
            {demo
              ? "Ventas de ejemplo por combustible"
              : "Ventas de hoy por combustible"}
          </h2>
          <div className="row g-3 mb-4">
            {["Superior", "Regular", "Diésel"].map((tipo, i) => {
              const filas = lista.filter((v) => v.combustible === tipo);
              const color = ["#047857", "#1d4ed8", "#92400e"][i];
              return (
                <div key={tipo} className="col-md-4">
                  <article
                    className="m-0 h-100"
                    style={{ borderTop: "4px solid " + color }}
                  >
                    <div className="d-flex justify-content-between align-items-center">
                      <span className="fw-semibold">
                        {tipo === "Diésel" ? tipo : "Gasolina " + tipo}
                      </span>
                      <Fuel size={20} color={color} aria-hidden="true" />
                    </div>
                    <strong style={{ color }}>${suma("total", filas)}</strong>
                    <span>
                      {suma("galones", filas)} gal · {filas.length}{" "}
                      {filas.length === 1 ? "venta" : "ventas"}
                    </span>
                  </article>
                </div>
              );
            })}
          </div>
        </>
      )}
      <div className="d-flex gap-3">
        <Link to="/usuarios">Ver usuarios</Link>
        <Link to="/publicaciones">Ver publicaciones</Link>
      </div>
      <h2 className="mt-5">Bitácora de la estación</h2>
      {posts.slice(0, 3).map((p) => (
        <article key={p.id}>
          <h2>{p.title}</h2>
          <p>{p.body}</p>
        </article>
      ))}
    </>
  );
}

function App() {
  const [usuarios, setUsuarios] = useState([]);
  const [posts, setPosts] = useState([]);
  const [ventas, setVentas] = useState(null);
  const [estado, setEstado] = useState("Cargando…");
  const [error, setError] = useState("");
  // Las ventas se cargan aparte para que una falla de Supabase no bloquee la actividad.
  useEffect(() => {
    Promise.all([api.get("/users"), api.get("/posts")])
      .then(([u, p]) => {
        // Nombres personalizados para la estación de servicio
        const nombres = [
          "Enrique Ramos",
          "Carlos Hernández",
          "María López",
          "José Martínez",
          "Ana Rodríguez",
          "Luis González",
          "Sofía Ramírez",
          "Daniel Flores",
          "Gabriela Pérez",
          "Óscar Castillo",
        ];

        // Correos ficticios para demostración académica
        const correos = [
          "enrique.ramos@fuelcore.example",
          "carlos.hernandez@fuelcore.example",
          "maria.lopez@fuelcore.example",
          "jose.martinez@fuelcore.example",
          "ana.rodriguez@fuelcore.example",
          "luis.gonzalez@fuelcore.example",
          "sofia.ramirez@fuelcore.example",
          "daniel.flores@fuelcore.example",
          "gabriela.perez@fuelcore.example",
          "oscar.castillo@fuelcore.example",
        ];

        // Personalizar los usuarios obtenidos desde JSONPlaceholder
        const usuariosPersonalizados = u.data
          .slice(0, 10)
          .map((usuario, index) => ({
            ...usuario,
            name: nombres[index],
            email: correos[index],
            company: {
              ...usuario.company,
              name: "FuelCore - Estación La Garita",
            },
          }));

        // Publicaciones relacionadas con la estación de servicio
        const incidencias = [
          {
            title: "Apertura de turno",
            body: "Se realizó la apertura del turno matutino, verificando la asistencia del personal y las condiciones generales de la estación.",
          },
          {
            title: "Cierre de caja",
            body: "Se realizó el arqueo de caja y la conciliación de ventas en efectivo, tarjetas y transferencias bancarias.",
          },
          {
            title: "Inventario de tienda",
            body: "Se realizó el conteo físico de productos y se reportaron las diferencias encontradas para su revisión.",
          },
          {
            title: "Recepción de combustible",
            body: "Se registró la recepción de gasolina superior, regular y diésel, junto con la documentación correspondiente.",
          },
          {
            title: "Facturación electrónica",
            body: "Se verificó el funcionamiento del sistema de facturación electrónica y la emisión de documentos tributarios.",
          },
          {
            title: "Mantenimiento de dispensadores",
            body: "Se registró una solicitud de mantenimiento preventivo para los dispensadores de combustible.",
          },
          {
            title: "Recepción de proveedores",
            body: "Se recibió mercadería de proveedores y se verificaron las cantidades contra las facturas de compra.",
          },
          {
            title: "Limpieza de pista",
            body: "Se completaron las actividades de limpieza y orden de las áreas de atención al cliente.",
          },
          {
            title: "Control de ventas diarias",
            body: "Se revisaron las ventas de combustible correspondientes al turno y los comprobantes de pago.",
          },
          {
            title: "Entrega de turno",
            body: "Se realizó la entrega del turno al personal entrante, comunicando las novedades y actividades pendientes.",
          },
        ];

        // Seleccionar una publicación original por cada usuario
        // y adaptar su contenido al contexto de FuelCore
        const publicacionesPersonalizadas = usuariosPersonalizados
          .map((usuario, index) => {
            const publicacion = p.data.find(
              (post) => post.userId === usuario.id,
            );

            if (!publicacion) return null;

            return {
              ...publicacion,
              title: incidencias[index].title,
              body: incidencias[index].body,
            };
          })
          .filter(Boolean);

        // Actualizar los estados de React
        setUsuarios(usuariosPersonalizados);
        setPosts(publicacionesPersonalizadas);
        setEstado("");
      })
      .catch(() => setEstado("No se pudo consultar JSONPlaceholder."));
    leerVentas()
      .then(setVentas)
      .catch(() =>
        setError(
          "No se pudo leer el historial. Revisá Supabase, la sesión anónima y la tabla ventas.",
        ),
      );
  }, []);
  const datos = { usuarios, posts, setPosts, ventas, setVentas };
  return (
    <>
      <header>
        <nav className="container">
          <span>
            <Fuel /> FuelCore
          </span>
          {Object.entries({
            "/": "Inicio",
            "/usuarios": "Usuarios",
            "/publicaciones": "Publicaciones",
            "/ventas": "Ventas",
          }).map(([ruta, nombre]) => (
            <NavLink key={ruta} to={ruta}>
              {nombre}
            </NavLink>
          ))}
        </nav>
      </header>
      <main className="container">
        {error && (
          <p role="alert">
            {error}{" "}
            <button onClick={() => location.reload()}>Reintentar</button>
          </p>
        )}
        {estado ? (
          <p>
            {estado}{" "}
            {estado !== "Cargando…" && (
              <button onClick={() => location.reload()}>Reintentar</button>
            )}
          </p>
        ) : (
          <Routes>
            <Route path="/" element={<Inicio {...datos} />} />
            <Route
              path="/usuarios"
              element={<Usuarios usuarios={usuarios} />}
            />
            <Route
              path="/usuarios/:id"
              element={<Publicaciones {...datos} />}
            />
            <Route
              path="/publicaciones"
              element={<Publicaciones {...datos} />}
            />
            <Route
              path="/ventas"
              element={
                ventas ? (
                  <Ventas {...datos} />
                ) : (
                  <p>{error ? "Ventas no disponibles" : "Cargando ventas…"}</p>
                )
              }
            />
            <Route
              path="*"
              element={
                <Link to="/">Página no encontrada · Volver al inicio</Link>
              }
            />
          </Routes>
        )}
      </main>
      <footer>FuelCore © 2026 · Enrique Ramos · Proyecto académico</footer>
    </>
  );
}
createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
);
