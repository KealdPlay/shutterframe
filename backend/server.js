import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import { connectDB } from "./db.js";

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4000;

const Servicio = mongoose.model(
  "Servicio",
  new mongoose.Schema({}, { strict: false, collection: "servicios_fotograficos" })
);

const Contratacion = mongoose.model(
  "Contratacion",
  new mongoose.Schema({}, { strict: false, collection: "contrataciones" })
);

app.get("/api/health", (req, res) => {
  res.json({
    ok: true,
    dbState: mongoose.connection.readyState,
    database: mongoose.connection.name
  });
});

// ================= SERVICIOS (GET, POST, PUT, DELETE) =================

app.get("/api/servicios", async (req, res) => {
  try {
    const { categoria = "Todas", buscar = "" } = req.query;
    const query = {};

    if (categoria && categoria !== "Todas") {
      query.categoria = categoria;
    }

    if (buscar.trim() !== "") {
      const regex = new RegExp(buscar.trim(), "i");
      query.$or = [{ nombre: regex }, { codigo: regex }];
    }

    const resultados = await Servicio.find(query).sort({ codigo: 1 });
    res.json(resultados);
  } catch (err) {
    res.status(500).json({ error: "Error al consultar servicios", detalle: err.message });
  }
});

app.post("/api/servicios", async (req, res) => {
  try {
    const { codigo, nombre, categoria, precio_mxn, duracion_horas, fotos_entregables, incluye_edicion, disponible } = req.body;

    if (!codigo?.trim() || !nombre?.trim() || !categoria?.trim() || Number(precio_mxn) <= 0) {
      return res.status(400).json({ error: "Completa código, nombre, categoría y un precio mayor a 0." });
    }

    const nuevoServicio = await Servicio.create({
      codigo: codigo.trim().toUpperCase(),
      nombre: nombre.trim(),
      categoria: categoria.trim(),
      precio_mxn: Number(precio_mxn),
      duracion_horas: Number(duracion_horas) || 1,
      fotos_entregables: Number(fotos_entregables) || 10,
      incluye_edicion: Boolean(incluye_edicion),
      disponible: disponible !== undefined ? Boolean(disponible) : true
    });

    res.status(201).json(nuevoServicio);
  } catch (err) {
    res.status(500).json({ error: "Error al registrar servicio", detalle: err.message });
  }
});

app.put("/api/servicios/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "ID de servicio no válido." });
    }

    const datosActualizados = { ...req.body };
    if (datosActualizados.precio_mxn !== undefined) {
      if (Number(datosActualizados.precio_mxn) <= 0) {
        return res.status(400).json({ error: "El precio debe ser mayor a 0." });
      }
      datosActualizados.precio_mxn = Number(datosActualizados.precio_mxn);
    }

    const actualizado = await Servicio.findByIdAndUpdate(id, datosActualizados, { new: true });
    if (!actualizado) {
      return res.status(404).json({ error: "Servicio no encontrado." });
    }

    res.json(actualizado);
  } catch (err) {
    res.status(500).json({ error: "Error al actualizar servicio", detalle: err.message });
  }
});

app.delete("/api/servicios/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "ID de servicio no válido." });
    }

    const eliminado = await Servicio.findByIdAndDelete(id);
    if (!eliminado) {
      return res.status(404).json({ error: "Servicio no encontrado." });
    }

    res.json({ mensaje: "Servicio eliminado correctamente", id });
  } catch (err) {
    res.status(500).json({ error: "Error al eliminar servicio", detalle: err.message });
  }
});

// ================= CONTRATACIONES (GET, POST, PUT, DELETE) =================

app.get("/api/contrataciones", async (req, res) => {
  try {
    const { estado = "Todos", buscar = "" } = req.query;
    const query = {};

    if (estado && estado !== "Todos") {
      query.estado = estado;
    }

    if (buscar.trim() !== "") {
      const regex = new RegExp(buscar.trim(), "i");
      query.$or = [
        { folio: regex },
        { cliente_nombre: regex },
        { servicio_codigo: regex },
        { ubicacion: regex }
      ];
    }

    const resultados = await Contratacion.find(query).sort({ fecha_sesion: 1 });
    res.json(resultados);
  } catch (err) {
    res.status(500).json({ error: "Error al consultar contrataciones", detalle: err.message });
  }
});

app.post("/api/contrataciones", async (req, res) => {
  try {
    const { folio, cliente_nombre, cliente_contacto, servicio_codigo, fecha_sesion, ubicacion, anticipo_pagado, total_acordado, estado } = req.body;

    if (
      !folio?.trim() ||
      !cliente_nombre?.trim() ||
      !cliente_contacto?.trim() ||
      !servicio_codigo?.trim() ||
      !fecha_sesion?.trim() ||
      !ubicacion?.trim() ||
      Number(total_acordado) <= 0
    ) {
      return res.status(400).json({
        error: "Faltan campos obligatorios o el total acordado es inválido."
      });
    }

    const nuevaContratacion = await Contratacion.create({
      folio: folio.trim().toUpperCase(),
      cliente_nombre: cliente_nombre.trim(),
      cliente_contacto: cliente_contacto.trim(),
      servicio_codigo: servicio_codigo.trim().toUpperCase(),
      fecha_sesion: fecha_sesion.trim(),
      ubicacion: ubicacion.trim(),
      anticipo_pagado: Number(anticipo_pagado) || 0,
      total_acordado: Number(total_acordado),
      estado: estado || "Pendiente"
    });

    res.status(201).json(nuevaContratacion);
  } catch (err) {
    res.status(500).json({ error: "Error al registrar contratación", detalle: err.message });
  }
});

app.put("/api/contrataciones/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "ID de contratación no válido." });
    }

    const datos = { ...req.body };
    if (datos.anticipo_pagado !== undefined) datos.anticipo_pagado = Number(datos.anticipo_pagado);
    if (datos.total_acordado !== undefined) {
      if (Number(datos.total_acordado) <= 0) {
        return res.status(400).json({ error: "El total acordado debe ser mayor a 0." });
      }
      datos.total_acordado = Number(datos.total_acordado);
    }

    const actualizada = await Contratacion.findByIdAndUpdate(id, datos, { new: true });
    if (!actualizada) {
      return res.status(404).json({ error: "Contratación no encontrada." });
    }

    res.json(actualizada);
  } catch (err) {
    res.status(500).json({ error: "Error al actualizar contratación", detalle: err.message });
  }
});

app.delete("/api/contrataciones/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "ID de contratación no válido." });
    }

    const eliminada = await Contratacion.findByIdAndDelete(id);
    if (!eliminada) {
      return res.status(404).json({ error: "Contratación no encontrada." });
    }

    res.json({ mensaje: "Contratación eliminada correctamente", id });
  } catch (err) {
    res.status(500).json({ error: "Error al eliminar contratación", detalle: err.message });
  }
});

connectDB(process.env.MONGODB_URI)
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Servidor API escuchando en http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("No se pudo iniciar el servidor:", err.message);
    process.exit(1);
  });