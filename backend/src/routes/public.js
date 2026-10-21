import { Router } from "express";
import rateLimit from "express-rate-limit";
import Form from "../models/Form.js";
import Submission from "../models/Submission.js";
import { badRequest, forbidden, notFound } from "../lib/errors.js";
import { submissionInputSchema } from "../forms/schemas.js";
import { sealAnswers, validateAnswers } from "../forms/answers.js";

// Lo que ve quien responde: sin claves de respuesta ni estado del editor.
const publicQuestion = (q) => ({
  id: q.id,
  questionText: q.questionText,
  questionType: q.questionType,
  options: q.questionType === "text" ? [] : q.options,
  required: Boolean(q.required),
});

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
