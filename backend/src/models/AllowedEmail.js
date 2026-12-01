import mongoose from "mongoose";

// Correos externos (fuera de los dominios institucionales) con permiso para
// entrar y crear formularios.
const allowedEmailSchema = new mongoose.Schema(
  {
    email: { type: String, trim: true, lowercase: true, required: true, unique: true },
    note: { type: String, trim: true, default: "" },
    addedBy: { type: String, trim: true, lowercase: true },
  },
  { timestamps: true },
);

export default mongoose.model("AllowedEmail", allowedEmailSchema);
