import mongoose from "mongoose";

export async function connectDB(uri) {
  if (!uri) {
    throw new Error("Falta la variable de entorno MONGODB_URI");
  }

  await mongoose.connect(uri);
  console.log("Conectado correctamente a MongoDB Atlas (shutterframe_db)");
}