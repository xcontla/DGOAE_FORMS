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
const { isEmailAllowed } = await import("../src/auth/access.js");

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

// Segundo ejemplo: secciones con saltos, imágenes y los tipos de pregunta nuevos.
const { default: Image } = await import("../src/models/Image.js");
const { deflateSync } = await import("node:zlib");

/** PNG de un color liso (sin dependencias) para las imágenes de ejemplo. */
function solidPng(width, height, [r, g, b]) {
  const crcTable = Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  const crc = (buf) => {
    let c = 0xffffffff;
    for (const byte of buf) c = crcTable[(c ^ byte) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const chunk = (type, data) => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type), data]);
    const sum = Buffer.alloc(4);
    sum.writeUInt32BE(crc(body));
    return Buffer.concat([len, body, sum]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr.set([8, 2, 0, 0, 0], 8);
  const row = Buffer.concat([Buffer.from([0]), Buffer.from(Array.from({ length: width }, () => [r, g, b]).flat())]);
  const raw = Buffer.concat(Array.from({ length: height }, () => row));
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}
const demoImages = {};
for (const [name, color, w, h] of [
  ["banner", [110, 37, 148], 480, 120],
  ["azul", [33, 150, 243], 120, 80],
  ["oro", [214, 162, 0], 120, 80],
]) {
  const data = solidPng(w, h, color);
  const img = await Image.create({ _id: randomUUID(), owner: "demo@unam.mx", contentType: "image/png", size: data.length, data });
  demoImages[name] = img._id;
}

const secEst = randomUUID();
const secOtro = randomUUID();
await Form.create({
  email: "demo@unam.mx",
  IdPregunta: randomUUID(),
  publicId: "demo-secciones",
  enabled: true,
  isEncrypted: true,
  document_name: "Encuesta con secciones",
  document_description: "Ejemplo con secciones, saltos según la respuesta, imágenes y todos los tipos de pregunta.",
  questions: [
    { id: randomUUID(), questionText: "Nombre completo", questionType: "short", required: true, options: [] },
    {
      id: randomUUID(),
      questionText: "Correo electrónico",
      questionType: "email",
      description: "Usaremos este correo solo para enviarte los resultados.",
      options: [],
    },
    {
      id: randomUUID(),
      questionText: "¿Eres estudiante de la UNAM?",
      questionType: "radio",
      required: true,
      branching: true,
      image: { id: demoImages.banner, alt: "Franja morada decorativa con los colores de la DGOAE" },
      options: [
        { optionText: "Sí", goTo: secEst },
        { optionText: "No", goTo: secOtro },
      ],
    },
    {
      id: secEst,
      questionType: "section",
      questionText: "Estudiantes",
      description: "Preguntas sobre tu experiencia en tu plantel.",
      goTo: "submit",
      options: [],
    },
    {
      id: randomUUID(),
      questionText: "Plantel",
      questionType: "dropdown",
      required: true,
      options: [{ optionText: "CCH Sur" }, { optionText: "CCH Oriente" }, { optionText: "ENP 6" }, { optionText: "FES Acatlán" }],
    },
    {
      id: randomUUID(),
      questionText: "¿Qué color de credencial tienes?",
      questionType: "radio",
      options: [
        { optionText: "Azul", image: { id: demoImages.azul, alt: "Rectángulo azul" } },
        { optionText: "Dorada", image: { id: demoImages.oro, alt: "Rectángulo dorado" } },
      ],
    },
    {
      id: randomUUID(),
      questionText: "Temas de interés",
      questionType: "checkbox",
      allowOther: true,
      options: [{ optionText: "Orientación vocacional" }, { optionText: "Becas" }, { optionText: "Salud mental" }],
    },
    {
      id: randomUUID(),
      questionText: "¿Qué tan satisfecho estás con la orientación recibida?",
      questionType: "scale",
      scaleMin: 1,
      scaleMax: 5,
      minLabel: "Nada",
      maxLabel: "Mucho",
      options: [],
    },
    {
      id: randomUUID(),
      questionText: "Califica los servicios",
      questionType: "grid",
      required: true,
      rows: [{ text: "Asesorías" }, { text: "Talleres" }, { text: "Biblioteca" }],
      options: [{ optionText: "Malo" }, { optionText: "Regular" }, { optionText: "Bueno" }, { optionText: "Excelente" }],
    },
    {
      id: secOtro,
      questionType: "section",
      questionText: "Público en general",
      description: "Cuéntanos un poco sobre ti.",
      options: [],
    },
    { id: randomUUID(), questionText: "Fecha de nacimiento", questionType: "date", options: [] },
    { id: randomUUID(), questionText: "Edad", questionType: "number", options: [] },
    { id: randomUUID(), questionText: "Teléfono", questionType: "phone", options: [] },
    { id: randomUUID(), questionText: "Comentarios", questionType: "text", options: [] },
  ],
});

const app = createApp({ config, verifyIdToken: () => Promise.reject(new Error("Sin Auth0 en sandbox")), verifyCaptcha: null });
const sessions = sessionManager({ secret: config.SESSION_SECRET, hours: 8, secure: false });

// Inicio de sesión de desarrollo, antes de las rutas de la app.
const sandbox = express();
sandbox.get("/dev/login", async (req, res) => {
  const email = String(req.query.email ?? "demo@unam.mx").trim().toLowerCase();
  // Mismas reglas que el inicio de sesión real: dominio institucional o lista de permitidos.
  if (!(await isEmailAllowed(email, config.ALLOWED_EMAIL_DOMAINS))) return res.redirect("/dgoaeforms/?acceso=denegado");
  await sessions.issue(res, { email, name: email.split("@")[0] });
  res.redirect("/dgoaeforms/");
});
sandbox.use(app);

sandbox.listen(config.PORT, "127.0.0.1", () => {
  console.log(`Sandbox en http://127.0.0.1:${config.PORT}`);
  console.log(`Formulario público: http://localhost:3001/dgoaeforms/responseform/${form.publicId}`);
  console.log("Con secciones: http://localhost:3001/dgoaeforms/responseform/demo-secciones");
  console.log("Entrar: http://localhost:3001/apiforms/dev/login?email=demo@unam.mx");
});
