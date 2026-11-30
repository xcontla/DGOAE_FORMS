import mongoose from "mongoose";

// Imágenes de preguntas y opciones. Se guardan en MongoDB para no depender
// de una carpeta del servidor. Pertenecen a un usuario (no a un formulario)
// porque al duplicar un formulario la copia sigue usando las mismas imágenes.
const imageSchema = new mongoose.Schema(
  {
    _id: { type: String }, // UUID: también es el identificador público
    owner: { type: String, required: true, lowercase: true, index: true },
    contentType: { type: String, required: true },
    size: { type: Number, required: true },
    data: { type: Buffer, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

export default mongoose.model("Image", imageSchema);
