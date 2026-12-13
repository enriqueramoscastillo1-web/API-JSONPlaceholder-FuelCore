import React, { useState } from "react";
import { Fuel } from "lucide-react";
import { modo, cambiarVenta } from "./api";
const precios = { Superior: 3.85, Regular: 3.65, Diésel: 3.45 };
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
  const total = Number((precio * Number(v.galones)).toFixed(2));
  function campo(k, valor) {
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
              guardar({ ...v, galones: Number(v.galones), precio, total }, id);
            }}
          >
            <h2>3. {id ? "Editar venta" : "Confirmar despacho"}</h2>
            {selector("Colaborador", "colaborador", [
              "",
              ...usuarios.map((u) => u.name),
            ])}
            {selector("Turno", "turno", ["Mañana", "Tarde", "Noche"])}
            <label>
              Galones
              <input
                type="number"
                min="0.01"
                step="0.01"
                max="99999"
                required
                value={v.galones}
                onChange={(e) => campo("galones", e.target.value)}
              />
            </label>
            {[5, 10, 15, 20].map((n) => (
              <button
                type="button"
                className="light me-1"
                key={n}
                onClick={() => campo("galones", n)}
              >
                {n}
              </button>
            ))}
            {selector("Pago", "pago", ["Efectivo", "Tarjeta", "Transferencia"])}
            <p className="total">
              Bomba {v.bomba} · {v.combustible}{" "}
              <strong>${total.toFixed(2)}</strong>
            </p>
            <button disabled={busy}>Guardar venta</button>{" "}
            <button
              className="light"
              type="button"
              onClick={() => {
                editar(null);
                set(inicial);
              }}
            >
              Limpiar
            </button>
          </form>
        </div>
      </div>
      <p role="status">{mensaje}</p>
      <h2>Historial de ventas</h2>
      {!ventas.length && "Todavía no hay ventas."}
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
