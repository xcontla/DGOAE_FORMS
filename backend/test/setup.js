// Variables de entorno de prueba. Debe importarse antes que cualquier módulo de src/.
import { randomBytes } from "node:crypto";

Object.assign(process.env, {
  NODE_ENV: "test",
  MONGO_URI: "mongodb://placeholder",
  AUTH0_DOMAIN: "example.auth0.com",
  AUTH0_CLIENT_ID: "test-client",
  SESSION_SECRET: "x".repeat(40),
  ENCRYPTION_KEY: randomBytes(32).toString("base64"),
  LEGACY_ENCRYPT_KEY: "@DGOAE-legacy-test",
  ALLOWED_EMAIL_DOMAINS: "unam.mx",
  ADMIN_EMAILS: "admin@unam.mx",
});
