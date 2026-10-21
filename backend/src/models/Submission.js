import mongoose from "mongoose";

// Una respuesta por documento (antes todas las respuestas de un formulario se
// acumulaban en un solo documento de la colección "responses").
//
// Si el formulario está cifrado, `answers` va vacío y el contenido completo va
// en `ciphertext` (AES-256-GCM). Cada respuesta tiene la forma
// { questionId, question, value } donde `value` es texto o arreglo de textos.
const submissionSchema = new mongoose.Schema(
  {
    formId: { type: String, required: true, index: true },
    encrypted: { type: Boolean, required: true },
    answers: { type: Array, default: undefined },
    ciphertext: { type: String },
    // Referencia al registro de origen cuando viene de la migración.
    legacyRef: { type: String, unique: true, sparse: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

export default mongoose.model("Submission", submissionSchema);
