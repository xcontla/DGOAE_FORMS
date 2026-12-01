import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import helmet from "helmet";
import { pinoHttp } from "pino-http";
import logger from "./lib/logger.js";
import { sessionManager } from "./auth/session.js";
import { errorHandler, notFoundHandler, requireAdmin, requireAuth, requireCsrfHeader } from "./middleware.js";
import authRoutes from "./routes/auth.js";
import formRoutes from "./routes/forms.js";
import publicRoutes from "./routes/public.js";
import adminRoutes from "./routes/admin.js";

/**
 * Crea la aplicación Express. `verifyIdToken` y `verifyCaptcha` se inyectan
 * para poder sustituirlos en pruebas o al cambiar de proveedor de identidad.
 */
export function createApp({ config, verifyIdToken, verifyCaptcha }) {
  const app = express();
  const sessions = sessionManager({
    secret: config.SESSION_SECRET,
    hours: config.SESSION_HOURS,
    secure: config.NODE_ENV === "production",
  });

  app.set("trust proxy", config.TRUST_PROXY);
  app.disable("x-powered-by");

  app.use(helmet());
  if (config.CORS_ORIGIN) {
    app.use(cors({ origin: config.CORS_ORIGIN, credentials: true }));
  }
  app.use(pinoHttp({ logger, autoLogging: config.NODE_ENV !== "test" }));
  app.use(express.json({ limit: "1mb" }));
  app.use(cookieParser());
  app.use(requireCsrfHeader);

  app.get("/health", (req, res) => res.json({ status: "ok" }));

  app.use("/auth", authRoutes({ config, sessions, verifyIdToken }));
  app.use("/public", publicRoutes({ config, verifyCaptcha }));
  app.use("/forms", requireAuth(sessions), formRoutes({ config }));
  app.use("/admin", requireAuth(sessions), requireAdmin(config.ADMIN_EMAILS), adminRoutes({ config }));

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
