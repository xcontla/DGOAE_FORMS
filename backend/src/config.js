import { existsSync } from "node:fs";
import { z } from "zod";

// Carga backend/.env si existe (Node >= 21.7). En producción también se pueden
// definir las variables directamente en el entorno (pm2, systemd, etc.).
const envFile = new URL("../.env", import.meta.url);
if (process.env.NODE_ENV !== "test" && existsSync(envFile)) {
  process.loadEnvFile(envFile);
}

const csv = (value) =>
  (value ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

const schema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().int().positive().default(9000),
  // 127.0.0.1 cuando Nginx está en el mismo servidor; 0.0.0.0 si está en otro.
  HOST: z.string().default("127.0.0.1"),
  MONGO_URI: z.string().min(1, "MONGO_URI es obligatorio"),

  // Origen permitido para CORS. Solo hace falta si el frontend se sirve desde
  // otro dominio; detrás de Nginx en el mismo dominio se deja vacío.
  CORS_ORIGIN: z.string().optional(),
  // Número de proxies (Nginx) delante de Express, para leer la IP real.
  TRUST_PROXY: z.coerce.number().int().min(0).default(1),

  // URL pública del frontend, para construir los enlaces para compartir.
  PUBLIC_APP_URL: z.string().url().default("http://localhost:3001/dgoaeforms"),

  // Auth0 (proveedor de identidad actual).
  AUTH0_DOMAIN: z.string().min(1, "AUTH0_DOMAIN es obligatorio"),
  AUTH0_CLIENT_ID: z.string().min(1, "AUTH0_CLIENT_ID es obligatorio"),

  // Sesión propia del backend (cookie httpOnly firmada).
  SESSION_SECRET: z.string().min(32, "SESSION_SECRET debe tener al menos 32 caracteres"),
  SESSION_HOURS: z.coerce.number().positive().default(8),

  // Política de acceso: dominios institucionales + lista de correos permitidos (en Mongo).
  ALLOWED_EMAIL_DOMAINS: z.string().default("unam.mx").transform(csv),
  ADMIN_EMAILS: z.string().default("").transform(csv),
  REQUIRE_EMAIL_VERIFIED: z
    .enum(["true", "false"])
    .default("true")
    .transform((v) => v === "true"),

  // Llave AES-256 (32 bytes en base64) para cifrar las respuestas en el servidor.
  ENCRYPTION_KEY: z
    .string()
    .refine((v) => Buffer.from(v, "base64").length === 32, "ENCRYPTION_KEY debe ser de 32 bytes en base64"),
  // Llave anterior de CryptoJS; solo la usa el script de migración.
  LEGACY_ENCRYPT_KEY: z.string().optional(),

  // reCAPTCHA v2. Sin secreto, la verificación se omite (solo en desarrollo).
  RECAPTCHA_SECRET: z.string().optional(),

  LOG_LEVEL: z.string().default("info"),
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  const issues = parsed.error.issues.map((i) => `  - ${i.path.join(".")}: ${i.message}`).join("\n");
  throw new Error(`Configuración inválida:\n${issues}`);
}

const config = parsed.data;

if (config.NODE_ENV === "production" && !config.RECAPTCHA_SECRET) {
  throw new Error("RECAPTCHA_SECRET es obligatorio en producción");
}

export default config;
