/**
 * Entorno local de prueba: API con MongoDB en memoria, datos de ejemplo e
 * inicio de sesión de desarrollo (sin Auth0). Nunca usar en producción.
 *
 *   npm run sandbox
 *   # en otra terminal: cd ../frontend && npm run dev
 *   # abrir http://localhost:3001/apiforms/dev/login?email=demo@unam.mx
 */
import { randomBytes, randomUUID } from "node:crypto";

Object.assign(process.env, {
  NODE_ENV: "test", // no carga .env ni exige reCAPTCHA
  MONGO_URI: "memory",
  AUTH0_DOMAIN: "sandbox.invalid",
  AUTH0_CLIENT_ID: "sandbox",
  SESSION_SECRET: randomBytes(32).toString("hex"),
  ENCRYPTION_KEY: randomBytes(32).toString("base64"),
  ADMIN_EMAILS: "demo@unam.mx",
});

const { MongoMemoryServer } = await import("mongodb-memory-server");
const { default: express } = await import("express");
const { default: mongoose } = await import("mongoose");
const { default: config } = await import("../src/config.js");
const { createApp } = await import("../src/app.js");
const { sessionManager } = await import("../src/auth/session.js");
const { default: Form } = await import("../src/models/Form.js");
const { default: Submission } = await import("../src/models/Submission.js");
const { sealAnswers } = await import("../src/forms/answers.js");

const mongo = await MongoMemoryServer.create();
await mongoose.connect(mongo.getUri());

// Datos de ejemplo.
const questions = [
  { id: randomUUID(), questionText: "Nombre completo", questionType: "text", options: [], required: true },
  {
    id: randomUUID(),
    questionText: "Plantel",
    questionType: "radio",
    options: [{ optionText: "CCH Sur" }, { optionText: "CCH Oriente" }, { optionText: "ENP 6" }],
    required: true,
  },
  {
    id: randomUUID(),
    questionText: "Temas de interés",
    questionType: "checkbox",
    options: [{ optionText: "Orientación vocacional" }, { optionText: "Becas" }, { optionText: "Salud mental" }],
  },
];
const form = await Form.create({
  email: "demo@unam.mx",
  IdPregunta: randomUUID(),
  publicId: "demo-publico",
  enabled: true,
  isEncrypted: true,
  document_name: "Encuesta de ejemplo",
  document_description: "Formulario de demostración del entorno local.",
  questions,
});
const samples = [
  ["Ana López", "CCH Sur", ["Becas"]],
  ["Luis Pérez", "ENP 6", ["Orientación vocacional", "Salud mental"]],
  ["María Ruiz", "CCH Sur", ["Becas", "Salud mental"]],
];
for (const [name, plantel, temas] of samples) {
  const answers = [name, plantel, temas].map((value, i) => ({ questionId: questions[i].id, question: questions[i].questionText, value }));
  await Submission.create({ formId: form.IdPregunta, ...sealAnswers(answers, true, config.ENCRYPTION_KEY) });
}

const app = createApp({ config, verifyIdToken: () => Promise.reject(new Error("Sin Auth0 en sandbox")), verifyCaptcha: null });
const sessions = sessionManager({ secret: config.SESSION_SECRET, hours: 8, secure: false });

// Inicio de sesión de desarrollo, antes de las rutas de la app.
const sandbox = express();
sandbox.get("/dev/login", async (req, res) => {
  const email = String(req.query.email ?? "demo@unam.mx").toLowerCase();
  await sessions.issue(res, { email, name: email.split("@")[0] });
  res.redirect("/dgoaeforms/");
});
sandbox.use(app);

sandbox.listen(config.PORT, "127.0.0.1", () => {
  console.log(`Sandbox en http://127.0.0.1:${config.PORT}`);
  console.log(`Formulario público: http://localhost:3001/dgoaeforms/responseform/${form.publicId}`);
  console.log("Entrar: http://localhost:3001/apiforms/dev/login?email=demo@unam.mx");
});
