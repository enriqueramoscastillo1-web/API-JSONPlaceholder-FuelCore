import React, { useState } from "react";
import { Fuel } from "lucide-react";
import { modo, cambiarVenta } from "./api";
const precios = { Superior: 3.85, Regular: 3.65, Diésel: 3.45 };
// Registros de solo lectura. Nunca se envían a Supabase ni a localStorage.
// Cada fila contiene bomba, combustible, galones, pago y colaborador.
export const ejemplos = [
  [1, "Superior", 10, "Efectivo", "Carlos Hernández"],
  [2, "Regular", 15, "Tarjeta", "María López"],
  [3, "Diésel", 25, "Efectivo", "José Martínez"],
  [4, "Superior", 12, "Tarjeta", "Ana Rodríguez"],
  [5, "Regular", 20, "Transferencia", "Luis González"],
  [6, "Diésel", 30, "Tarjeta", "Sofía Ramírez"],
  [7, "Superior", 8, "Efectivo", "Daniel Flores"],
  [8, "Regular", 18, "Efectivo", "Gabriela Pérez"],
  [1, "Diésel", 40, "Transferencia", "Óscar Castillo"],
  [3, "Superior", 16, "Tarjeta", "Carlos Hernández"],
  [5, "Regular", 22, "Efectivo", "María López"],
  [7, "Diésel", 35, "Tarjeta", "José Martínez"],
].map(([bomba, combustible, galones, pago, colaborador], i) => ({
  id: "demo-" + i,
  bomba,
  combustible,
  galones,
  pago,
  colaborador,
  turno: i < 6 ? "Mañana" : "Tarde",
  total: (Math.round(precios[combustible] * 100) * galones) / 100,
}));

function Muestra() {
  return (
    <div className="my-3">
      <h2>Ventas de demostración</h2>
      <p className="alert alert-info">
        12 ejemplos de solo lectura · 251 galones · $899.35. Estos registros no
        forman parte de tus ventas.
      </p>
      {ejemplos.map((x) => (
        <article key={x.id}>
          <small>
            {x.colaborador} · {x.turno} · Ejemplo
          </small>
          <h2>
            Bomba {x.bomba} · {x.combustible} · {x.galones} gal · $
            {x.total.toFixed(2)} · {x.pago}
          </h2>
        </article>
      ))}
    </div>
  );
}

const inicial = {
  bomba: 1,
  combustible: "Superior",
  galones: "",
  colaborador: "",
  turno: "Mañana",
  pago: "Efectivo",
};

export default function Ventas({ usuarios, ventas, setVentas }) {
  const [v, set] = useState(inicial);
  const [id, editar] = useState(null);
  const [mensaje, avisar] = useState("");
  const [busy, bloquear] = useState(false);
  const precio = precios[v.combustible];
  // El último campo escrito queda fijo, incluso al cambiar de combustible.
  const [dolares, cambiarDolares] = useState(null);
  const porMonto = dolares !== null;
  const precioCentavos = Math.round(precio * 100);
  const centavos = porMonto
    ? Math.round(Number(dolares) * 100)
    : Math.round(
        (Math.round(Number(v.galones) * 10000) * precioCentavos) / 10000,
      );
  const total = centavos / 100;
  const galones = porMonto
    ? dolares === ""
      ? ""
      : (centavos / precioCentavos).toFixed(4)
    : v.galones;
  const monto = porMonto ? dolares : v.galones === "" ? "" : total.toFixed(2);
  function campo(k, valor) {
    if (k === "galones") cambiarDolares(null);
    set({ ...v, [k]: valor });
  }
  function selector(label, k, opciones) {
    return (
      <label>
        {label}
        <select
          required
          value={v[k]}
          onChange={(e) => campo(k, e.target.value)}
        >
          {opciones.map((o) => (
            <option key={o} value={o}>
              {o || "Seleccionar"}
            </option>
          ))}
        </select>
      </label>
    );
  }
  async function guardar(datos, clave) {
    if (!datos && !confirm("¿Eliminar venta?")) return;
    bloquear(true);
    try {
      setVentas(await cambiarVenta(ventas, datos, clave));
      editar(null);
      set(inicial);
      cambiarDolares(null);
      avisar(
        !datos
          ? "Venta eliminada."
          : clave
            ? "Venta actualizada."
            : "Venta registrada.",
      );
    } catch {
      avisar("Error de guardado. Revisá el historial antes de repetir.");
    } finally {
      bloquear(false);
    }
  }
  return (
    <>
      <small>{modo}</small>
      <h1>Ventas de combustible</h1>
      <p>Control de pista · Precios de demostración en USD por galón</p>
      {!ventas.length && (
        <a href="#historial">Ver las 12 ventas de ejemplo ↓</a>
      )}
      <div className="row">
        <div className="col-lg-7">
          <article>
            <h2>1. Seleccioná la bomba</h2>
            <div className="bombas">
              {Array.from({ length: 8 }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  aria-pressed={n === v.bomba}
                  onClick={() => campo("bomba", n)}
                >
                  <Fuel />
                  <br />
                  Bomba {n}
                </button>
              ))}
            </div>
          </article>
          <article>
            <h2>2. Elegí el combustible</h2>
            <div className="d-flex gap-2 flex-wrap">
              {Object.entries(precios).map(([k, p]) => (
                <button
                  className="flex-fill"
                  key={k}
                  aria-pressed={v.combustible === k}
                  onClick={() => campo("combustible", k)}
                >
                  {k}
                  <br />${p.toFixed(2)}
                </button>
              ))}
            </div>
          </article>
        </div>
        <div className="col-lg-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              guardar({ ...v, galones: Number(galones), precio, total }, id);
            }}
          >
            <h2>3. {id ? "Editar venta" : "Confirmar despacho"}</h2>
            {selector("Colaborador", "colaborador", [
              "",
              ...usuarios.map((u) => u.name),
            ])}
            {selector("Turno", "turno", ["Mañana", "Tarde", "Noche"])}
            <small>
              Escribí galones o dólares. El otro valor se calcula
              automáticamente.
            </small>
            <label>
              Galones
              <input
                name="galones"
                inputMode="decimal"
                type="number"
                min="0.0001"
                step="0.0001"
                max="99999"
                required
                placeholder="0.0000"
                value={galones}
                onChange={(e) => campo("galones", e.target.value)}
              />
            </label>
            <label>
              Dólares (USD)
              <input
                name="dolares"
                inputMode="decimal"
                type="number"
                min="0.01"
                step="0.01"
                max={(99999 * precio).toFixed(2)}
                required
                placeholder="0.00"
                value={monto}
                onChange={(e) => cambiarDolares(e.target.value)}
              />
            </label>
            <div className="d-flex flex-wrap gap-1 mb-2">
              {[5, 10, 15, 20].map((n) => (
                <button
                  key={n}
                  type="button"
                  className="light"
                  onClick={() => campo("galones", n)}
                >
                  {n} gal
                </button>
              ))}
            </div>
            <div className="d-flex flex-wrap gap-1 mb-2">
              {[5, 10, 15, 20].map((n) => (
                <button
                  key={n}
                  type="button"
                  className="light"
                  onClick={() => cambiarDolares(String(n))}
                >
                  ${n}
                </button>
              ))}
            </div>
            {selector("Pago", "pago", ["Efectivo", "Tarjeta", "Transferencia"])}
            <p className="total">
              Bomba {v.bomba} · {v.combustible} <br />
              {Number(galones).toFixed(4)} gal · ${precio.toFixed(2)} / gal
              <strong aria-live="polite">${total.toFixed(2)}</strong>
            </p>
            <button disabled={busy}>Guardar venta</button>{" "}
            <button
              className="light"
              type="button"
              onClick={() => {
                editar(null);
                set(inicial);
                cambiarDolares(null);
              }}
            >
              Limpiar
            </button>
          </form>
        </div>
      </div>
      <p role="status">{mensaje}</p>
      <h2 id="historial">Historial de ventas</h2>
      {ventas.length === 0 ? (
        <Muestra />
      ) : (
        <details className="mb-3">
          <summary className="text-success fw-semibold">
            Ver ejemplos por separado
          </summary>
          <Muestra />
        </details>
      )}
      {ventas.map((x) => (
        <article key={x.id}>
          <small>
            {new Date(x.created_at).toLocaleString("es-SV")} · {x.colaborador} ·{" "}
            {x.turno}
          </small>
          <h2>
            Bomba {x.bomba} · {x.combustible} · {x.galones} gal · $
            {Number(x.total).toFixed(2)} · {x.pago}
          </h2>
          <button
            disabled={busy}
            className="light"
            onClick={() => {
              editar(x.id);
              cambiarDolares(null);
              set(
                Object.fromEntries(Object.keys(inicial).map((k) => [k, x[k]])),
              );
              window.scrollTo(0, 0);
            }}
          >
            Editar
          </button>{" "}
          <button
            className="light text-danger"
            disabled={busy}
            onClick={() => guardar(null, x.id)}
          >
            Eliminar
          </button>
        </article>
      ))}
    </>
  );
}
