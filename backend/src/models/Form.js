import mongoose from "mongoose";

// Se conservan los nombres de campo de la versión anterior (colección "forms")
// para no tener que renombrar datos existentes.
const formSchema = new mongoose.Schema(
  {
    // Correo del dueño, siempre en minúsculas.
    email: { type: String, trim: true, lowercase: true, required: true, index: true },
    // Identificador interno del formulario (lo usa el editor).
    IdPregunta: { type: String, trim: true, required: true, unique: true },
    // Identificador público para responder (antes `gid` en "allaccesses").
    // `sparse` permite arrancar antes de migrar documentos que aún no lo tienen.
    publicId: { type: String, required: true, unique: true, sparse: true },
    enabled: { type: Boolean, default: false },
    isEncrypted: { type: Boolean, default: true },
    document_name: { type: String, trim: true, default: "Formulario sin título" },
    document_description: { type: String, trim: true, default: "" },
    questions: { type: Array, default: [] },
    fechaEntrega: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

/** Representación que se envía al frontend. */
formSchema.methods.toApi = function toApi() {
  return {
    id: this.IdPregunta,
    publicId: this.publicId,
    owner: this.email,
    name: this.document_name,
    description: this.document_description,
    questions: this.questions,
    isEncrypted: this.isEncrypted,
    enabled: this.enabled,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

export default mongoose.model("Form", formSchema);
