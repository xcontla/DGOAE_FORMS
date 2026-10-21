import { Router } from "express";
import { z } from "zod";
import AllowedEmail from "../models/AllowedEmail.js";

const allowInput = z.object({
  email: z.email().transform((e) => e.toLowerCase()),
  note: z.string().trim().max(300).default(""),
});

// Administración de la lista de correos externos permitidos.
export default function adminRoutes() {
  const router = Router();

  router.get("/allowed-emails", async (req, res) => {
    const items = await AllowedEmail.find().sort({ email: 1 }).lean();
    res.json({ items: items.map(({ email, note, addedBy, createdAt }) => ({ email, note, addedBy, createdAt })) });
  });

  router.post("/allowed-emails", async (req, res) => {
    const { email, note } = allowInput.parse(req.body);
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
