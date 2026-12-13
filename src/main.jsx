import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, Link, NavLink } from "react-router-dom";
import { Fuel } from "lucide-react";
import "bootstrap/dist/css/bootstrap.min.css";
import "./style.css";
import { api, leerVentas } from "./api";
import { Usuarios, Publicaciones } from "./Publicaciones";
import Ventas from "./Ventas";

function Inicio({ ventas, usuarios, posts }) {
  const hoy = new Date().toDateString();
  const lista = ventas?.filter(
    (x) => new Date(x.created_at).toDateString() === hoy,
  );
  const suma = (k) => lista?.reduce((s, x) => s + Number(x[k]), 0).toFixed(2);
  const indicadores = {
    "Ventas de hoy": lista ? "$" + suma("total") : "—",
    "Galones de hoy": suma("galones") ?? "—",
    Usuarios: usuarios.length,
    Publicaciones: posts.length,
  };
  return (
    <>
      <section>
        <small>ESTACIÓN LA GARITA</small>
        <h1>Bienvenido, Enrique</h1>
        <p>Revisá la bitácora y las ventas del día.</p>
        <Link to="/ventas">Registrar venta →</Link>
      </section>
      <div className="grid">
        {Object.entries(indicadores).map(([k, v]) => (
          <article key={k}>
            <small>{k}</small>
            <strong>{v}</strong>
          </article>
        ))}
      </div>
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
        setUsuarios(u.data);
        setPosts(p.data);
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
