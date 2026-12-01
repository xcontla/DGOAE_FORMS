import { Router } from "express";
import { z } from "zod";
import AllowedEmail from "../models/AllowedEmail.js";
import { isInstitutionalEmail } from "../auth/access.js";
import { badRequest } from "../lib/errors.js";

const allowInput = z.object({
  email: z.email().transform((e) => e.toLowerCase()),
  note: z.string().trim().max(300).default(""),
});

// Administración de la lista de correos externos permitidos.
export default function adminRoutes({ config }) {
  const router = Router();

  router.get("/allowed-emails", async (req, res) => {
    const items = await AllowedEmail.find().sort({ email: 1 }).lean();
    res.json({
      items: items.map(({ email, note, addedBy, createdAt }) => ({ email, note, addedBy, createdAt })),
      // Para explicar en pantalla quién entra sin estar en la lista y quién administra.
      domains: config.ALLOWED_EMAIL_DOMAINS,
      admins: config.ADMIN_EMAILS,
    });
  });

  router.post("/allowed-emails", async (req, res) => {
    const { email, note } = allowInput.parse(req.body);
    if (isInstitutionalEmail(email, config.ALLOWED_EMAIL_DOMAINS)) {
      throw badRequest("Ese correo ya tiene acceso por ser institucional; no hace falta agregarlo.");
    }
    await AllowedEmail.updateOne(
      { email },
      { $set: { note }, $setOnInsert: { addedBy: req.user.email } },
      { upsert: true },
    );
    res.status(201).json({ email });
  });

  router.delete("/allowed-emails/:email", async (req, res) => {
    await AllowedEmail.deleteOne({ email: req.params.email.toLowerCase() });
    res.status(204).end();
  });

  return router;
}
