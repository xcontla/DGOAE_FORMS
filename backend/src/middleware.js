import { ZodError } from "zod";
import Form from "./models/Form.js";
import { HttpError, badRequest, forbidden, notFound, unauthorized } from "./lib/errors.js";
import { describeZodError } from "./forms/schemas.js";
import logger from "./lib/logger.js";

/**
 * Las peticiones que modifican datos deben llevar este encabezado. Un sitio
 * externo no puede añadirlo sin una verificación CORS previa, lo que protege
 * la cookie de sesión contra CSRF.
 */
export const CSRF_HEADER = "x-requested-with";

export function requireCsrfHeader(req, res, next) {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method) || req.get(CSRF_HEADER)) return next();
  next(forbidden("Falta el encabezado X-Requested-With"));
}

export function requireAuth(sessions) {
  return async (req, res, next) => {
    const user = await sessions.read(req);
    if (!user) return next(unauthorized());
    req.user = user;
    next();
  };
}

export function requireAdmin(adminEmails) {
  return (req, res, next) => {
    if (!adminEmails.includes(req.user?.email)) return next(forbidden());
    next();
  };
}

const ID_PATTERN = /^[A-Za-z0-9-]{1,64}$/;

/** Valida `:id` en la ruta. */
export function checkFormId(req, res, next) {
  if (!ID_PATTERN.test(req.params.id)) return next(badRequest("Identificador inválido"));
  next();
}

/** Carga el formulario `:id` y verifica que pertenezca al usuario en sesión. */
export async function loadOwnedForm(req, res, next) {
  const form = await Form.findOne({ IdPregunta: req.params.id });
  if (!form) return next(notFound("Formulario no encontrado"));
  if (form.email !== req.user.email) return next(forbidden("Este formulario no es tuyo"));
  req.form = form;
  next();
}

export function notFoundHandler(req, res) {
  res.status(404).json({ error: "Ruta no encontrada" });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message });
  }
  if (err instanceof ZodError) {
    return res.status(400).json({ error: describeZodError(err) });
  }
  if (err.type === "entity.too.large") {
    return res.status(413).json({ error: "El archivo es demasiado grande (máximo 2 MB por imagen)" });
  }
  if (err.type === "entity.parse.failed") {
    return res.status(err.status ?? 400).json({ error: "Cuerpo de la solicitud inválido" });
  }
  (req.log ?? logger).error({ err }, "Error no controlado");
  res.status(500).json({ error: "Error interno del servidor" });
}
