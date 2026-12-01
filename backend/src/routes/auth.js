import { Router } from "express";
import { z } from "zod";
import { isEmailAllowed } from "../auth/access.js";
import { badRequest, forbidden, unauthorized } from "../lib/errors.js";

const sessionInput = z.object({ idToken: z.string().min(1).max(10_000) });

export default function authRoutes({ config, sessions, verifyIdToken }) {
  const router = Router();
  const toUser = (u) => ({ ...u, admin: config.ADMIN_EMAILS.includes(u.email) });

  // Cambia el ID token del proveedor por una sesión propia del backend.
  router.post("/session", async (req, res) => {
    const { idToken } = sessionInput.parse(req.body);

    let profile;
    try {
      profile = await verifyIdToken(idToken);
    } catch {
      throw unauthorized("Token de inicio de sesión inválido");
    }

    if (!profile.email) throw badRequest("El proveedor no entregó un correo electrónico");
    if (config.REQUIRE_EMAIL_VERIFIED && !profile.emailVerified) {
      throw forbidden("Debes verificar tu correo electrónico antes de entrar");
    }
    if (!(await isEmailAllowed(profile.email, config.ALLOWED_EMAIL_DOMAINS))) {
      throw forbidden("Tu correo no tiene acceso. Solicita que lo agreguen a la lista de correos permitidos.");
    }

    const user = { email: profile.email, name: profile.name, picture: profile.picture };
    await sessions.issue(res, user);
    req.log.info({ user: user.email }, "Inicio de sesión");
    res.json({ user: toUser(user) });
  });

  router.get("/me", async (req, res) => {
    const user = await sessions.read(req);
    if (!user) throw unauthorized();
    res.json({ user: toUser(user) });
  });

  router.post("/logout", (req, res) => {
    sessions.clear(res);
    res.status(204).end();
  });

  return router;
}
