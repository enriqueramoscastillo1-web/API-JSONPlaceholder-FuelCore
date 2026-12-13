import axios from "axios";
import { createClient } from "@supabase/supabase-js";

export const api = axios.create({
  baseURL: "https://jsonplaceholder.typicode.com",
  timeout: 15000,
});
const { VITE_SUPABASE_URL: url, VITE_SUPABASE_KEY: key } = import.meta.env;
const db = url && key ? createClient(url, key) : null;
export const modo = db
  ? "Supabase · Sesión personal"
  : "Modo local · Solo este navegador";

// Una sesión anónima da a cada navegador su propio historial.
export async function leerVentas() {
  if (!db) return JSON.parse(localStorage.getItem("fuelcoreVentas") || "[]");
  const { data, error } = await db.auth.getSession();
  if (error) throw error;
  if (!data.session) {
    const login = await db.auth.signInAnonymously();
    if (login.error) throw login.error;
  }
  const result = await db
    .from("ventas")
    .select("*")
    .order("created_at", { ascending: false });
  if (result.error) throw result.error;
  return result.data;
}

export async function cambiarVenta(lista, datos, id) {
  if (db) {
    const tabla = db.from("ventas");
    const consulta = !datos
      ? tabla.delete().eq("id", id)
      : id
        ? tabla.update(datos).eq("id", id)
        : tabla.insert(datos);
    const { error } = await consulta.select().single();
    if (error) throw error;
    return leerVentas();
  }
  const nueva = !datos
    ? lista.filter((v) => v.id !== id)
    : id
      ? lista.map((v) => (v.id === id ? { ...v, ...datos } : v))
      : [
          { ...datos, id: Date.now(), created_at: new Date().toISOString() },
          ...lista,
        ];
  localStorage.setItem("fuelcoreVentas", JSON.stringify(nueva));
  return nueva;
}
