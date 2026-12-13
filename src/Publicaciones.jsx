import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useParams } from "react-router-dom";
import { api } from "./api";

export function Usuarios({ usuarios }) {
  const [texto, buscar] = useState("");
  const lista = usuarios.filter((u) =>
    u.name.toLowerCase().includes(texto.toLowerCase()),
  );
  return (
    <>
      <h1>Usuarios</h1>
      <input
        placeholder="Buscar colaborador"
        aria-label="Buscar colaborador"
        onChange={(e) => buscar(e.target.value)}
      />
      <div className="grid">
        {lista.map((u) => (
          <article key={u.id}>
            <small>{u.company.name}</small>
            <h2>{u.name}</h2>
            <p>{u.email}</p>
            <Link to={"/usuarios/" + u.id}>Ver publicaciones →</Link>
          </article>
        ))}
      </div>
      {!lista.length && "No se encontraron colaboradores."}
    </>
  );
}

function Formulario({ post, usuarios, guardar, cerrar }) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: post });
  const regla = { validate: (v) => !!v?.trim() || "Escribí un texto válido." };
  return (
    <form onSubmit={handleSubmit(guardar)} noValidate>
      <h2>{post.id ? "Editar" : "Nueva"} publicación</h2>
      <label>
        Usuario
        <select
          {...register("userId", {
            required: true,
            valueAsNumber: true,
            min: 1,
          })}
        >
          <option value="">Elegir colaborador</option>
          {usuarios.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name}
            </option>
          ))}
        </select>
      </label>
      {errors.userId && <b>Seleccioná un usuario.</b>}
      <label>
        Título
        <input {...register("title", regla)} />
      </label>
      <b>{errors.title?.message}</b>
      <label>
        Contenido
        <textarea rows="3" {...register("body", regla)} />
      </label>
      <b>{errors.body?.message}</b>
      <div>
        <button disabled={isSubmitting}>Guardar</button>{" "}
        <button type="button" className="light" onClick={cerrar}>
          Cancelar
        </button>
      </div>
    </form>
  );
}

export function Publicaciones({ usuarios, posts, setPosts }) {
  const { id } = useParams();
  const usuario = usuarios.find((u) => u.id === Number(id));
  const [actual, editar] = useState(null);
  const [texto, buscar] = useState("");
  const [mensaje, avisar] = useState("");
  const [ocupado, bloquear] = useState(false);
  // La misma lista sirve para la vista general y el detalle por autor.
  const lista = posts.filter(
    (p) =>
      (!id || p.userId === Number(id)) &&
      p.title.toLowerCase().includes(texto.toLowerCase()),
  );
  async function cambiar(datos, p) {
    if (!datos && !confirm("¿Eliminar esta publicación?")) return;
    bloquear(true);
    try {
      // JSONPlaceholder no conserva los nuevos registros. Se distinguen con un ID local.
      if (!p.id) {
        await api.post("/posts", datos);
        setPosts((prev) => [
          { ...datos, id: "local-" + crypto.randomUUID() },
          ...prev,
        ]);
      } else {
        if (typeof p.id === "number") {
          if (datos) await api.put("/posts/" + p.id, datos);
          else await api.delete("/posts/" + p.id);
        }
        setPosts((prev) =>
          datos
            ? prev.map((x) => (x.id === p.id ? { ...x, ...datos } : x))
            : prev.filter((x) => x.id !== p.id),
        );
      }
      avisar(
        "Publicación " +
          (!datos ? "eliminada" : p.id ? "actualizada" : "creada") +
          " correctamente.",
      );
      editar(null);
      buscar("");
    } catch {
      avisar("No se pudo completar la operación. Intentá de nuevo.");
    } finally {
      bloquear(false);
    }
  }
  if (id && !usuario)
    return <Link to="/usuarios">Usuario no encontrado. Volver a usuarios</Link>;
  return (
    <>
      {id ? (
        <>
          <Link to="/usuarios">← Volver a usuarios</Link>
          <h1>{usuario.name}</h1>
          <p>
            {usuario.email} · {usuario.company.name}
          </p>
        </>
      ) : (
        <>
          <h1>Publicaciones</h1>
          <button
            onClick={() => {
              editar({});
              avisar("");
            }}
          >
            + Nueva publicación
          </button>
        </>
      )}
      <p role="status">{mensaje}</p>
      {actual && (
        <Formulario
          key={actual.id || "nuevo"}
          post={actual}
          usuarios={usuarios}
          guardar={(d) => cambiar(d, actual)}
          cerrar={() => editar(null)}
        />
      )}
      <input
        aria-label="Buscar publicación"
        placeholder="Buscar por título"
        value={texto}
        onChange={(e) => buscar(e.target.value)}
      />
      {!lista.length && <p>No hay publicaciones disponibles.</p>}
      {lista.map((p) => (
        <article key={p.id}>
          <small>{usuarios.find((u) => u.id === p.userId)?.name}</small>
          <h2>{p.title}</h2>
          <p>{p.body}</p>
          {!id && !actual && (
            <>
              <button
                disabled={ocupado}
                className="light"
                onClick={() => {
                  editar(p);
                  avisar("");
                  window.scrollTo(0, 0);
                }}
              >
                Editar
              </button>{" "}
              <button
                disabled={ocupado}
                className="light text-danger"
                onClick={() => cambiar(null, p)}
              >
                Eliminar
              </button>
            </>
          )}
        </article>
      ))}
    </>
  );
}
