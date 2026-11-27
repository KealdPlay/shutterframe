import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import { connectDB } from "./db.js";

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4000;

// Apuntamos exactamente a las colecciones ya creadas en shutterframe_db
const Servicio = mongoose.model(
  "Servicio",
  new mongoose.Schema({}, { strict: false, collection: "servicios_fotograficos" })
);

const Contratacion = mongoose.model(
  "Contratacion",
  new mongoose.Schema({}, { strict: false, collection: "contrataciones" })
);

// Ruta de verificación rápida
app.get("/api/health", (req, res) => {
  res.json({
    ok: true,
    dbState: mongoose.connection.readyState, // 1 = conectado
    database: mongoose.connection.name
  });
});

// CONSULTA 1: Servicios fotográficos (filtro por categoría y búsqueda por texto)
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

// CONSULTA 2: Contrataciones (filtro por estado y búsqueda por folio, cliente o servicio)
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