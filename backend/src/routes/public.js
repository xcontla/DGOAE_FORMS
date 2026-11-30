import { Router } from "express";
import rateLimit from "express-rate-limit";
import Form from "../models/Form.js";
import Image from "../models/Image.js";
import Submission from "../models/Submission.js";
import { badRequest, forbidden, notFound } from "../lib/errors.js";
import { submissionInputSchema } from "../forms/schemas.js";
import { sealAnswers, validateAnswers } from "../forms/answers.js";

const PUBLIC_FIELDS = [
  "description",
  "image",
  "allowOther",
  "branching",
  "goTo",
  "scaleMin",
  "scaleMax",
  "minLabel",
  "maxLabel",
  "rows",
];
const USES_OPTIONS = new Set(["radio", "checkbox", "dropdown", "grid"]);

// Lo que ve quien responde: sin claves de respuesta ni estado del editor.
const publicQuestion = (q) => {
  const out = {
    id: q.id,
    questionText: q.questionText,
    questionType: q.questionType ?? "text",
    options: USES_OPTIONS.has(q.questionType) ? q.options ?? [] : [],
    required: Boolean(q.required),
  };
  for (const field of PUBLIC_FIELDS) if (q[field] !== undefined) out[field] = q[field];
  return out;
};

export default function publicRoutes({ config, verifyCaptcha }) {
  const router = Router();

  const submitLimiter = rateLimit({
    windowMs: 10 * 60 * 1000,
    limit: config.NODE_ENV === "test" ? 1000 : 30,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { error: "Demasiados envíos. Intenta de nuevo en unos minutos." },
  });

  async function findForm(publicId) {
    if (!/^[A-Za-z0-9-]{1,64}$/.test(publicId)) throw notFound("Formulario no encontrado");
    const form = await Form.findOne({ publicId });
    if (!form) throw notFound("Formulario no encontrado");
    return form;
  }

  router.get("/forms/:publicId", async (req, res) => {
    const form = await findForm(req.params.publicId);
    if (!form.enabled) {
      return res.json({ form: { name: form.document_name, enabled: false, description: "", questions: [] } });
    }
    res.json({
      form: {
        name: form.document_name,
        description: form.document_description,
        enabled: true,
        questions: form.questions.map(publicQuestion),
      },
    });
  });

  // Imágenes de preguntas y opciones. Son públicas como el formulario mismo.
  router.get("/images/:imageId", async (req, res) => {
    if (!/^[A-Za-z0-9-]{1,64}$/.test(req.params.imageId)) throw notFound("Imagen no encontrada");
    const image = await Image.findById(req.params.imageId, { data: 1, contentType: 1 });
    if (!image) throw notFound("Imagen no encontrada");
    res
      .type(image.contentType)
      .set("Cache-Control", "public, max-age=31536000, immutable")
      .set("Content-Security-Policy", "default-src 'none'")
      .send(image.data);
  });

  router.post("/forms/:publicId/responses", submitLimiter, async (req, res) => {
    const form = await findForm(req.params.publicId);
    if (!form.enabled) throw forbidden("Este formulario no está recibiendo respuestas");

    const input = submissionInputSchema.parse(req.body);

    if (verifyCaptcha && !(await verifyCaptcha(input.captchaToken, req.ip))) {
      throw badRequest("No se pudo verificar el reCAPTCHA");
    }

    const answers = validateAnswers(form.questions, input.answers);
    await Submission.create({
      formId: form.IdPregunta,
      ...sealAnswers(answers, form.isEncrypted, config.ENCRYPTION_KEY),
    });
    res.status(201).json({ ok: true });
  });

  return router;
}
