import { randomUUID } from "node:crypto";
import express, { Router } from "express";
import { z } from "zod";
import Form from "../models/Form.js";
import Image from "../models/Image.js";
import Submission from "../models/Submission.js";
import { badRequest, forbidden } from "../lib/errors.js";
import { MAX_IMAGE_BYTES, MAX_IMAGES_PER_USER, detectImageType, pruneImages } from "../forms/images.js";
import { checkFormId, loadOwnedForm } from "../middleware.js";
import { formInputSchema, withQuestionIds } from "../forms/schemas.js";
import { openAnswers } from "../forms/answers.js";
import { buildColumns, buildWorkbook, rowValues } from "../forms/export.js";

const statusInput = z.object({ enabled: z.boolean() });

export default function formRoutes({ config }) {
  const router = Router();
  const owned = [checkFormId, loadOwnedForm];

  const shareUrl = (form) => `${config.PUBLIC_APP_URL}/responseform/${form.publicId}`;

  async function loadSubmissions(form) {
    const docs = await Submission.find({ formId: form.IdPregunta }).sort({ createdAt: 1 }).lean();
    return docs.map((s) => ({
      id: String(s._id),
      createdAt: s.createdAt,
      answers: openAnswers(s, config.ENCRYPTION_KEY),
    }));
  }

  // Formularios del usuario, con su número de respuestas.
  router.get("/", async (req, res) => {
    const forms = await Form.find({ email: req.user.email }).sort({ updatedAt: -1 });
    const counts = await Submission.aggregate([
      { $match: { formId: { $in: forms.map((f) => f.IdPregunta) } } },
      { $group: { _id: "$formId", count: { $sum: 1 } } },
    ]);
    const countById = new Map(counts.map((c) => [c._id, c.count]));
    res.json({
      forms: forms.map((f) => ({ ...f.toApi(), responseCount: countById.get(f.IdPregunta) ?? 0 })),
    });
  });

  // Crea el formulario si no existe o lo actualiza si es del usuario.
  router.put("/:id", checkFormId, async (req, res) => {
    const input = formInputSchema.parse(req.body);
    const fields = {
      document_name: input.name,
      document_description: input.description,
      isEncrypted: input.isEncrypted,
      questions: withQuestionIds(input.questions),
    };

    let form = await Form.findOne({ IdPregunta: req.params.id });
    if (form && form.email !== req.user.email) throw forbidden("Este formulario no es tuyo");

    if (form) {
      form.set(fields);
      await form.save();
      return res.json({ form: form.toApi() });
    }

    form = await Form.create({
      ...fields,
      email: req.user.email,
      IdPregunta: req.params.id,
      publicId: randomUUID(),
      enabled: false,
    });
    res.status(201).json({ form: form.toApi() });
  });

  router.get("/:id", owned, (req, res) => {
    res.json({ form: req.form.toApi(), shareUrl: shareUrl(req.form) });
  });

  router.delete("/:id", owned, async (req, res) => {
    await Submission.deleteMany({ formId: req.form.IdPregunta });
    await req.form.deleteOne();
    await pruneImages(req.user.email);
    req.log.info({ user: req.user.email, form: req.form.IdPregunta }, "Formulario eliminado");
    res.status(204).end();
  });

  router.post("/:id/duplicate", owned, async (req, res) => {
    const copy = await Form.create({
      email: req.user.email,
      IdPregunta: randomUUID(),
      publicId: randomUUID(),
      enabled: false,
      isEncrypted: req.form.isEncrypted,
      document_name: `${req.form.document_name} (copia)`,
      document_description: req.form.document_description,
      questions: req.form.questions,
    });
    res.status(201).json({ form: copy.toApi() });
  });

  router.patch("/:id/status", owned, async (req, res) => {
    const { enabled } = statusInput.parse(req.body);
    req.form.enabled = enabled;
    await req.form.save();
    res.json({ form: req.form.toApi() });
  });

  // Sube una imagen (cuerpo binario, Content-Type image/*) para usarla en el formulario.
  router.post(
    "/:id/images",
    owned,
    express.raw({ type: "image/*", limit: MAX_IMAGE_BYTES }),
    async (req, res) => {
      const contentType = detectImageType(req.body);
      if (!contentType) throw badRequest("Formato no permitido. Usa una imagen PNG, JPG, GIF o WebP de hasta 2 MB.");
      if ((await Image.countDocuments({ owner: req.user.email })) >= MAX_IMAGES_PER_USER) {
        throw badRequest("Alcanzaste el límite de imágenes. Borra formularios que ya no uses.");
      }
      const image = await Image.create({
        _id: randomUUID(),
        owner: req.user.email,
        contentType,
        size: req.body.length,
        data: req.body,
      });
      res.status(201).json({ image: { id: image._id } });
    },
  );

  router.get("/:id/responses", owned, async (req, res) => {
    const submissions = await loadSubmissions(req.form);
    const { columns, textToKey } = buildColumns(req.form.questions, submissions);
    res.json({
      form: req.form.toApi(),
      columns,
      submissions: submissions.map((s) => ({ ...s, values: rowValues(s, textToKey) })),
    });
  });

  router.get("/:id/responses.xlsx", owned, async (req, res) => {
    const submissions = await loadSubmissions(req.form);
    const buffer = await buildWorkbook(req.form, submissions);
    const filename = `${req.form.document_name || "respuestas"}.xlsx`.replace(/[^\w.\- áéíóúñÁÉÍÓÚÑ]/g, "_");
    res
      .type("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
      .attachment(filename)
      .send(Buffer.from(buffer));
  });

  return router;
}
