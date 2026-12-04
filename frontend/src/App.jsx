import { useEffect, useState } from "react";

const API_URL = "http://localhost:4000/api";

const CATEGORIAS = ["Retrato", "Eventos", "Producto", "Astrofotografía"];
const ESTADOS = ["Pendiente", "Confirmada", "En edición", "Entregada"];

const SERVICIO_INICIAL = {
  codigo: "",
  nombre: "",
  categoria: "Retrato",
  precio_mxn: "",
  duracion_horas: "1.5",
  fotos_entregables: "20",
  incluye_edicion: true,
  disponible: true
};

const CONTRATACION_INICIAL = {
  folio: "",
  cliente_nombre: "",
  cliente_contacto: "",
  servicio_codigo: "RET-01",
  fecha_sesion: "",
  ubicacion: "",
  anticipo_pagado: "0",
  total_acordado: "",
  estado: "Pendiente"
};

export default function App() {
  const [pestanaActiva, setPestanaActiva] = useState("servicios");
  const [mensajeOk, setMensajeOk] = useState("");
  const [error, setError] = useState("");

  // ==================== ESTADO SERVICIOS ====================
  const [servicios, setServicios] = useState([]);
  const [categoriaFiltro, setCategoriaFiltro] = useState("Todas");
  const [buscarServicio, setBuscarServicio] = useState("");
  const [loadingServicios, setLoadingServicios] = useState(false);
  const [formServicio, setFormServicio] = useState(SERVICIO_INICIAL);
  const [editandoServicioId, setEditandoServicioId] = useState(null);

  // ==================== ESTADO CONTRATACIONES ====================
  const [contrataciones, setContrataciones] = useState([]);
  const [estadoFiltro, setEstadoFiltro] = useState("Todos");
  const [buscarContratacion, setBuscarContratacion] = useState("");
  const [loadingContrataciones, setLoadingContrataciones] = useState(false);
  const [formContratacion, setFormContratacion] = useState(CONTRATACION_INICIAL);
  const [editandoContratacionId, setEditandoContratacionId] = useState(null);

  // ==================== CONSULTAS (GET) ====================
  async function cargarServicios(cat = categoriaFiltro, bus = buscarServicio) {
    setLoadingServicios(true);
    setError("");
    try {
      const params = new URLSearchParams({ categoria: cat, buscar: bus });
      const res = await fetch(`${API_URL}/servicios?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error al cargar servicios");
      setServicios(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingServicios(false);
    }
  }

  async function cargarContrataciones(est = estadoFiltro, bus = buscarContratacion) {
    setLoadingContrataciones(true);
    setError("");
    try {
      const params = new URLSearchParams({ estado: est, buscar: bus });
      const res = await fetch(`${API_URL}/contrataciones?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error al cargar contrataciones");
      setContrataciones(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingContrataciones(false);
    }
  }

  useEffect(() => {
    cargarServicios(categoriaFiltro, buscarServicio);
  }, [categoriaFiltro, buscarServicio]);

  useEffect(() => {
    cargarContrataciones(estadoFiltro, buscarContratacion);
  }, [estadoFiltro, buscarContratacion]);

  // ==================== CRUD SERVICIOS ====================
  function validarServicio() {
    if (!formServicio.codigo.trim()) return "El código del servicio es obligatorio.";
    if (!formServicio.nombre.trim()) return "El nombre del servicio es obligatorio.";
    if (!formServicio.categoria.trim()) return "La categoría es obligatoria.";
    if (Number(formServicio.precio_mxn) <= 0) return "El precio debe ser mayor a 0.";
    if (Number(formServicio.duracion_horas) <= 0) return "La duración debe ser mayor a 0.";
    if (Number(formServicio.fotos_entregables) < 1) return "Indica al menos 1 foto entregable.";
    return null;
  }

  async function handleSubmitServicio(e) {
    e.preventDefault();
    setError("");
    setMensajeOk("");

    const validacionError = validarServicio();
    if (validacionError) {
      setError(validacionError);
      return;
    }

    const payload = {
      ...formServicio,
      precio_mxn: Number(formServicio.precio_mxn),
      duracion_horas: Number(formServicio.duracion_horas),
      fotos_entregables: Number(formServicio.fotos_entregables)
    };

    try {
      const url = editandoServicioId
        ? `${API_URL}/servicios/${editandoServicioId}`
        : `${API_URL}/servicios`;
      const method = editandoServicioId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error al guardar servicio");

      setMensajeOk(
        editandoServicioId
          ? `Servicio "${data.nombre}" actualizado en MongoDB Atlas.`
          : `Servicio "${data.nombre}" registrado en MongoDB Atlas.`
      );
      setFormServicio(SERVICIO_INICIAL);
      setEditandoServicioId(null);
      await cargarServicios();
    } catch (err) {
      setError(err.message);
    }
  }

  function iniciarEdicionServicio(srv) {
    setError("");
    setMensajeOk("");
    setEditandoServicioId(srv._id);
    setFormServicio({
      codigo: srv.codigo || "",
      nombre: srv.nombre || "",
      categoria: srv.categoria || "Retrato",
      precio_mxn: srv.precio_mxn ?? "",
      duracion_horas: srv.duracion_horas ?? "1.5",
      fotos_entregables: srv.fotos_entregables ?? "20",
      incluye_edicion: Boolean(srv.incluye_edicion),
      disponible: srv.disponible !== undefined ? Boolean(srv.disponible) : true
    });
  }

  async function eliminarServicio(srv) {
    if (!window.confirm(`¿Eliminar el servicio "${srv.nombre}" (${srv.codigo})?`)) return;
    setError("");
    setMensajeOk("");
    try {
      const res = await fetch(`${API_URL}/servicios/${srv._id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error al eliminar servicio");
      if (editandoServicioId === srv._id) {
        setEditandoServicioId(null);
        setFormServicio(SERVICIO_INICIAL);
      }
      setMensajeOk(`Servicio "${srv.codigo}" eliminado de MongoDB Atlas.`);
      await cargarServicios();
    } catch (err) {
      setError(err.message);
    }
  }

  // ==================== CRUD CONTRATACIONES ====================
  function validarContratacion() {
    if (!formContratacion.folio.trim()) return "El folio es obligatorio.";
    if (!formContratacion.cliente_nombre.trim()) return "El nombre del cliente es obligatorio.";
    if (!formContratacion.cliente_contacto.trim()) return "El contacto del cliente es obligatorio.";
    if (!formContratacion.servicio_codigo.trim()) return "El código de servicio es obligatorio.";
    if (!formContratacion.fecha_sesion.trim()) return "La fecha de sesión es obligatoria.";
    if (!formContratacion.ubicacion.trim()) return "La ubicación es obligatoria.";
    if (Number(formContratacion.total_acordado) <= 0) return "El total acordado debe ser mayor a 0.";
    if (Number(formContratacion.anticipo_pagado) < 0) return "El anticipo no puede ser negativo.";
    if (Number(formContratacion.anticipo_pagado) > Number(formContratacion.total_acordado)) {
      return "El anticipo no puede superar el total acordado.";
    }
    return null;
  }

  async function handleSubmitContratacion(e) {
    e.preventDefault();
    setError("");
    setMensajeOk("");

    const validacionError = validarContratacion();
    if (validacionError) {
      setError(validacionError);
      return;
    }

    const payload = {
      ...formContratacion,
      anticipo_pagado: Number(formContratacion.anticipo_pagado),
      total_acordado: Number(formContratacion.total_acordado)
    };

    try {
      const url = editandoContratacionId
        ? `${API_URL}/contrataciones/${editandoContratacionId}`
        : `${API_URL}/contrataciones`;
      const method = editandoContratacionId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error al guardar contratación");

      setMensajeOk(
        editandoContratacionId
          ? `Contratación ${data.folio} actualizada en MongoDB Atlas.`
          : `Contratación ${data.folio} registrada en MongoDB Atlas.`
      );
      setFormContratacion(CONTRATACION_INICIAL);
      setEditandoContratacionId(null);
      await cargarContrataciones();
    } catch (err) {
      setError(err.message);
    }
  }

  function iniciarEdicionContratacion(ctr) {
    setError("");
    setMensajeOk("");
    setEditandoContratacionId(ctr._id);
    setFormContratacion({
      folio: ctr.folio || "",
      cliente_nombre: ctr.cliente_nombre || "",
      cliente_contacto: ctr.cliente_contacto || "",
      servicio_codigo: ctr.servicio_codigo || "",
      fecha_sesion: ctr.fecha_sesion || "",
      ubicacion: ctr.ubicacion || "",
      anticipo_pagado: ctr.anticipo_pagado ?? "0",
      total_acordado: ctr.total_acordado ?? "",
      estado: ctr.estado || "Pendiente"
    });
  }

  async function eliminarContratacion(ctr) {
    if (!window.confirm(`¿Eliminar la contratación ${ctr.folio} de ${ctr.cliente_nombre}?`)) return;
    setError("");
    setMensajeOk("");
    try {
      const res = await fetch(`${API_URL}/contrataciones/${ctr._id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error al eliminar contratación");
      if (editandoContratacionId === ctr._id) {
        setEditandoContratacionId(null);
        setFormContratacion(CONTRATACION_INICIAL);
      }
      setMensajeOk(`Contratación ${ctr.folio} eliminada de MongoDB Atlas.`);
      await cargarContrataciones();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "24px", fontFamily: "system-ui, sans-serif" }}>
      <header style={{ marginBottom: "20px" }}>
        <h1 style={{ margin: 0 }}>ShutterFrame Studio — Semana 3 (CRUD en la Nube)</h1>
        <p style={{ color: "#555", marginTop: "6px" }}>
          Operaciones en tiempo real con MongoDB Atlas (<code>shutterframe_db</code>)
        </p>

        <div style={{ display: "flex", gap: "10px", marginTop: "14px" }}>
          <button
            onClick={() => {
              setPestanaActiva("servicios");
              setError("");
              setMensajeOk("");
            }}
            style={{
              padding: "8px 16px",
              cursor: "pointer",
              fontWeight: pestanaActiva === "servicios" ? "700" : "400"
            }}
          >
            Catálogo de Servicios ({servicios.length})
          </button>
          <button
            onClick={() => {
              setPestanaActiva("contrataciones");
              setError("");
              setMensajeOk("");
            }}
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

      {mensajeOk && (
        <div style={{ padding: "12px", background: "#e6f7ed", color: "#135e29", borderRadius: "6px", marginBottom: "16px" }}>
          {mensajeOk}
        </div>
      )}

      {pestanaActiva === "servicios" ? (
        <section>
          {/* Formulario Crear / Editar Servicio */}
          <form
            onSubmit={handleSubmitServicio}
            style={{
              border: "1px solid #ddd",
              borderRadius: "8px",
              padding: "16px",
              marginBottom: "20px",
              background: "#fafafa"
            }}
          >
            <h2 style={{ marginTop: 0, fontSize: "18px" }}>
              {editandoServicioId ? "Editar Servicio Fotográfico" : "Registrar Nuevo Servicio Fotográfico"}
            </h2>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: "12px" }}>
              <input
                type="text"
                placeholder="Código (ej. RET-06)"
                value={formServicio.codigo}
                onChange={(e) => setFormServicio({ ...formServicio, codigo: e.target.value })}
                style={{ padding: "8px" }}
              />
              <input
                type="text"
                placeholder="Nombre del servicio"
                value={formServicio.nombre}
                onChange={(e) => setFormServicio({ ...formServicio, nombre: e.target.value })}
                style={{ padding: "8px" }}
              />
              <select
                value={formServicio.categoria}
                onChange={(e) => setFormServicio({ ...formServicio, categoria: e.target.value })}
                style={{ padding: "8px" }}
              >
                {CATEGORIAS.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              <input
                type="number"
                placeholder="Precio MXN"
                value={formServicio.precio_mxn}
                onChange={(e) => setFormServicio({ ...formServicio, precio_mxn: e.target.value })}
                style={{ padding: "8px" }}
              />
              <input
                type="number"
                step="0.5"
                placeholder="Duración (hrs)"
                value={formServicio.duracion_horas}
                onChange={(e) => setFormServicio({ ...formServicio, duracion_horas: e.target.value })}
                style={{ padding: "8px" }}
              />
              <input
                type="number"
                placeholder="Fotos entregables"
                value={formServicio.fotos_entregables}
                onChange={(e) => setFormServicio({ ...formServicio, fotos_entregables: e.target.value })}
                style={{ padding: "8px" }}
              />
            </div>

            <div style={{ display: "flex", gap: "20px", alignItems: "center", marginTop: "12px", flexWrap: "wrap" }}>
              <label style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <input
                  type="checkbox"
                  checked={formServicio.incluye_edicion}
                  onChange={(e) => setFormServicio({ ...formServicio, incluye_edicion: e.target.checked })}
                />
                Incluye edición
              </label>

              <label style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <input
                  type="checkbox"
                  checked={formServicio.disponible}
                  onChange={(e) => setFormServicio({ ...formServicio, disponible: e.target.checked })}
                />
                Disponible
              </label>

              <button type="submit" style={{ padding: "8px 16px", cursor: "pointer", fontWeight: "600" }}>
                {editandoServicioId ? "Guardar Cambios" : "Registrar Servicio"}
              </button>

              {editandoServicioId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditandoServicioId(null);
                    setFormServicio(SERVICIO_INICIAL);
                  }}
                  style={{ padding: "8px 14px", cursor: "pointer" }}
                >
                  Cancelar
                </button>
              )}
            </div>
          </form>

          {/* Filtros de Servicios */}
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginBottom: "18px" }}>
            <input
              type="text"
              placeholder="Buscar por nombre o código..."
              value={buscarServicio}
              onChange={(e) => setBuscarServicio(e.target.value)}
              style={{ padding: "8px 12px", minWidth: "260px" }}
            />
            <select
              value={categoriaFiltro}
              onChange={(e) => setCategoriaFiltro(e.target.value)}
              style={{ padding: "8px 12px" }}
            >
              <option value="Todas">Categoría: Todas</option>
              {CATEGORIAS.map((cat) => (
                <option key={cat} value={cat}>Categoría: {cat}</option>
              ))}
            </select>
          </div>

          {loadingServicios ? (
            <p>Cargando servicios desde la nube...</p>
          ) : servicios.length === 0 ? (
            <p>No se encontraron servicios.</p>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))", gap: "14px" }}>
              {servicios.map((srv) => (
                <article key={srv._id} style={{ border: "1px solid #ddd", borderRadius: "8px", padding: "14px" }}>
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
                    Edición: {srv.incluye_edicion ? "Sí" : "No"} ·{" "}
                    <strong>{srv.disponible ? "Disponible" : "No disponible"}</strong>
                  </p>
                  <div style={{ display: "flex", gap: "8px", marginTop: "12px" }}>
                    <button onClick={() => iniciarEdicionServicio(srv)} style={{ padding: "6px 12px", cursor: "pointer" }}>
                      Editar
                    </button>
                    <button onClick={() => eliminarServicio(srv)} style={{ padding: "6px 12px", cursor: "pointer" }}>
                      Eliminar
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      ) : (
        <section>
          {/* Formulario Crear / Editar Contratación */}
          <form
            onSubmit={handleSubmitContratacion}
            style={{
              border: "1px solid #ddd",
              borderRadius: "8px",
              padding: "16px",
              marginBottom: "20px",
              background: "#fafafa"
            }}
          >
            <h2 style={{ marginTop: 0, fontSize: "18px" }}>
              {editandoContratacionId ? "Editar Contratación" : "Registrar Nueva Contratación"}
            </h2>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: "12px" }}>
              <input
                type="text"
                placeholder="Folio (ej. CTR-2026-006)"
                value={formContratacion.folio}
                onChange={(e) => setFormContratacion({ ...formContratacion, folio: e.target.value })}
                style={{ padding: "8px" }}
              />
              <input
                type="text"
                placeholder="Nombre del cliente"
                value={formContratacion.cliente_nombre}
                onChange={(e) => setFormContratacion({ ...formContratacion, cliente_nombre: e.target.value })}
                style={{ padding: "8px" }}
              />
              <input
                type="text"
                placeholder="Teléfono o correo"
                value={formContratacion.cliente_contacto}
                onChange={(e) => setFormContratacion({ ...formContratacion, cliente_contacto: e.target.value })}
                style={{ padding: "8px" }}
              />
              <input
                type="text"
                placeholder="Código servicio (ej. RET-01)"
                value={formContratacion.servicio_codigo}
                onChange={(e) => setFormContratacion({ ...formContratacion, servicio_codigo: e.target.value })}
                style={{ padding: "8px" }}
              />
              <input
                type="date"
                value={formContratacion.fecha_sesion}
                onChange={(e) => setFormContratacion({ ...formContratacion, fecha_sesion: e.target.value })}
                style={{ padding: "8px" }}
              />
              <input
                type="text"
                placeholder="Ubicación / Locación"
                value={formContratacion.ubicacion}
                onChange={(e) => setFormContratacion({ ...formContratacion, ubicacion: e.target.value })}
                style={{ padding: "8px" }}
              />
              <input
                type="number"
                placeholder="Anticipo pagado"
                value={formContratacion.anticipo_pagado}
                onChange={(e) => setFormContratacion({ ...formContratacion, anticipo_pagado: e.target.value })}
                style={{ padding: "8px" }}
              />
              <input
                type="number"
                placeholder="Total acordado"
                value={formContratacion.total_acordado}
                onChange={(e) => setFormContratacion({ ...formContratacion, total_acordado: e.target.value })}
                style={{ padding: "8px" }}
              />
              <select
                value={formContratacion.estado}
                onChange={(e) => setFormContratacion({ ...formContratacion, estado: e.target.value })}
                style={{ padding: "8px" }}
              >
                {ESTADOS.map((est) => (
                  <option key={est} value={est}>{est}</option>
                ))}
              </select>
            </div>

            <div style={{ display: "flex", gap: "12px", marginTop: "12px" }}>
              <button type="submit" style={{ padding: "8px 16px", cursor: "pointer", fontWeight: "600" }}>
                {editandoContratacionId ? "Guardar Cambios" : "Registrar Contratación"}
              </button>

              {editandoContratacionId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditandoContratacionId(null);
                    setFormContratacion(CONTRATACION_INICIAL);
                  }}
                  style={{ padding: "8px 14px", cursor: "pointer" }}
                >
                  Cancelar
                </button>
              )}
            </div>
          </form>

          {/* Filtros de Contrataciones */}
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginBottom: "18px" }}>
            <input
              type="text"
              placeholder="Buscar por folio, cliente, código o ubicación..."
              value={buscarContratacion}
              onChange={(e) => setBuscarContratacion(e.target.value)}
              style={{ padding: "8px 12px", minWidth: "280px" }}
            />
            <select
              value={estadoFiltro}
              onChange={(e) => setEstadoFiltro(e.target.value)}
              style={{ padding: "8px 12px" }}
            >
              <option value="Todos">Estado: Todos</option>
              {ESTADOS.map((est) => (
                <option key={est} value={est}>Estado: {est}</option>
              ))}
            </select>
          </div>

          {loadingContrataciones ? (
            <p>Cargando contrataciones desde la nube...</p>
          ) : contrataciones.length === 0 ? (
            <p>No se encontraron contrataciones.</p>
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
                    <th>Acciones</th>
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
                      <td>
                        <div style={{ display: "flex", gap: "6px" }}>
                          <button onClick={() => iniciarEdicionContratacion(ctr)} style={{ padding: "4px 10px", cursor: "pointer" }}>
                            Editar
                          </button>
                          <button onClick={() => eliminarContratacion(ctr)} style={{ padding: "4px 10px", cursor: "pointer" }}>
                            Eliminar
                          </button>
                        </div>
                      </td>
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