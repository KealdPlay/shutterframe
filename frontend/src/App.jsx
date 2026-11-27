import { useEffect, useState } from "react";

const API_URL = "http://localhost:4000/api";

const CATEGORIAS = ["Todas", "Retrato", "Eventos", "Producto", "Astrofotografía"];
const ESTADOS = ["Todos", "Pendiente", "Confirmada", "En edición", "Entregada"];

export default function App() {
  const [pestanaActiva, setPestanaActiva] = useState("servicios");

  // Estados para Servicios
  const [servicios, setServicios] = useState([]);
  const [categoria, setCategoria] = useState("Todas");
  const [buscarServicio, setBuscarServicio] = useState("");
  const [loadingServicios, setLoadingServicios] = useState(false);

  // Estados para Contrataciones
  const [contrataciones, setContrataciones] = useState([]);
  const [estado, setEstado] = useState("Todos");
  const [buscarContratacion, setBuscarContratacion] = useState("");
  const [loadingContrataciones, setLoadingContrataciones] = useState(false);

  const [error, setError] = useState("");

  // Consulta 1: Servicios fotográficos
  useEffect(() => {
    let cancelado = false;

    async function cargarServicios() {
      setLoadingServicios(true);
      setError("");
      try {
        const params = new URLSearchParams({
          categoria,
          buscar: buscarServicio
        });
        const res = await fetch(`${API_URL}/servicios?${params.toString()}`);
        if (!res.ok) throw new Error("Error al obtener servicios desde la API");
        const data = await res.json();
        if (!cancelado) setServicios(data);
      } catch (err) {
        if (!cancelado) setError(err.message);
      } finally {
        if (!cancelado) setLoadingServicios(false);
      }
    }

    cargarServicios();
    return () => {
      cancelado = true;
    };
  }, [categoria, buscarServicio]);

  // Consulta 2: Contrataciones
  useEffect(() => {
    let cancelado = false;

    async function cargarContrataciones() {
      setLoadingContrataciones(true);
      setError("");
      try {
        const params = new URLSearchParams({
          estado,
          buscar: buscarContratacion
        });
        const res = await fetch(`${API_URL}/contrataciones?${params.toString()}`);
        if (!res.ok) throw new Error("Error al obtener contrataciones desde la API");
        const data = await res.json();
        if (!cancelado) setContrataciones(data);
      } catch (err) {
        if (!cancelado) setError(err.message);
      } finally {
        if (!cancelado) setLoadingContrataciones(false);
      }
    }

    cargarContrataciones();
    return () => {
      cancelado = true;
    };
  }, [estado, buscarContratacion]);

  return (
    <div style={{ maxWidth: "1050px", margin: "0 auto", padding: "24px", fontFamily: "system-ui, sans-serif" }}>
      <header style={{ marginBottom: "20px" }}>
        <h1 style={{ margin: 0 }}>ShutterFrame Studio — Semana 2</h1>
        <p style={{ color: "#555", marginTop: "6px" }}>
          Consumo de datos en tiempo real desde MongoDB Atlas (<code>shutterframe_db</code>)
        </p>

        <div style={{ display: "flex", gap: "10px", marginTop: "14px" }}>
          <button
            onClick={() => setPestanaActiva("servicios")}
            style={{
              padding: "8px 16px",
              cursor: "pointer",
              fontWeight: pestanaActiva === "servicios" ? "700" : "400"
            }}
          >
            Catálogo de Servicios ({servicios.length})
          </button>
          <button
            onClick={() => setPestanaActiva("contrataciones")}
            style={{
              padding: "8px 16px",
              cursor: "pointer",
              fontWeight: pestanaActiva === "contrataciones" ? "700" : "400"
            }}
          >
            Contrataciones ({contrataciones.length})
          </button>
        </div>
      </header>

      {error && (
        <div style={{ padding: "12px", background: "#ffe6e6", color: "#900", borderRadius: "6px", marginBottom: "16px" }}>
          {error}
        </div>
      )}

      {pestanaActiva === "servicios" ? (
        <section>
          {/* Filtros de Servicios */}
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginBottom: "18px" }}>
            <input
              type="text"
              placeholder="Buscar por nombre o código (ej. RET-01)..."
              value={buscarServicio}
              onChange={(e) => setBuscarServicio(e.target.value)}
              style={{ padding: "8px 12px", minWidth: "260px" }}
            />

            <select value={categoria} onChange={(e) => setCategoria(e.target.value)} style={{ padding: "8px 12px" }}>
              {CATEGORIAS.map((cat) => (
                <option key={cat} value={cat}>
                  Categoría: {cat}
                </option>
              ))}
            </select>
          </div>

          {loadingServicios ? (
            <p>Cargando servicios desde la nube...</p>
          ) : servicios.length === 0 ? (
            <p>No se encontraron servicios con ese filtro.</p>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "14px" }}>
              {servicios.map((srv) => (
                <article
                  key={srv._id}
                  style={{ border: "1px solid #ddd", borderRadius: "8px", padding: "14px" }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", color: "#666" }}>
                    <strong>{srv.codigo}</strong>
                    <span>{srv.categoria}</span>
                  </div>
                  <h3 style={{ margin: "8px 0" }}>{srv.nombre}</h3>
                  <p style={{ margin: "4px 0" }}>
                    <strong>Precio:</strong> ${Number(srv.precio_mxn).toLocaleString("es-MX")} MXN
                  </p>
                  <p style={{ margin: "4px 0" }}>
                    <strong>Duración:</strong> {srv.duracion_horas} hrs · <strong>Fotos:</strong> {srv.fotos_entregables}
                  </p>
                  <p style={{ margin: "4px 0", fontSize: "13px" }}>
                    Edición incluida: {srv.incluye_edicion ? "Sí" : "No"} ·{" "}
                    <strong>{srv.disponible ? "Disponible" : "No disponible"}</strong>
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>
      ) : (
        <section>
          {/* Filtros de Contrataciones */}
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginBottom: "18px" }}>
            <input
              type="text"
              placeholder="Buscar por folio, cliente, código o ubicación..."
              value={buscarContratacion}
              onChange={(e) => setBuscarContratacion(e.target.value)}
              style={{ padding: "8px 12px", minWidth: "280px" }}
            />

            <select value={estado} onChange={(e) => setEstado(e.target.value)} style={{ padding: "8px 12px" }}>
              {ESTADOS.map((est) => (
                <option key={est} value={est}>
                  Estado: {est}
                </option>
              ))}
            </select>
          </div>

          {loadingContrataciones ? (
            <p>Cargando contrataciones desde la nube...</p>
          ) : contrataciones.length === 0 ? (
            <p>No se encontraron contrataciones con ese filtro.</p>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table width="100%" cellPadding="10" style={{ borderCollapse: "collapse", border: "1px solid #ddd" }}>
                <thead>
                  <tr style={{ background: "#f5f5f5", textAlign: "left" }}>
                    <th>Folio</th>
                    <th>Cliente</th>
                    <th>Servicio</th>
                    <th>Fecha</th>
                    <th>Ubicación</th>
                    <th>Anticipo</th>
                    <th>Total</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {contrataciones.map((ctr) => (
                    <tr key={ctr._id} style={{ borderTop: "1px solid #ddd" }}>
                      <td><strong>{ctr.folio}</strong></td>
                      <td>{ctr.cliente_nombre}</td>
                      <td>{ctr.servicio_codigo}</td>
                      <td>{ctr.fecha_sesion}</td>
                      <td>{ctr.ubicacion}</td>
                      <td>${Number(ctr.anticipo_pagado).toLocaleString("es-MX")}</td>
                      <td>${Number(ctr.total_acordado).toLocaleString("es-MX")}</td>
                      <td>{ctr.estado}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}