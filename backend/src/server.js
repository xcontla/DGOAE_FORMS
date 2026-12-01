import config from "./config.js";
import logger from "./lib/logger.js";
import { connectDB, disconnectDB } from "./db.js";
import { createApp } from "./app.js";
import { auth0Verifier } from "./auth/providers.js";
import { recaptchaVerifier } from "./lib/captcha.js";

await connectDB(config.MONGO_URI);

if (!config.RECAPTCHA_SECRET) {
  logger.warn("RECAPTCHA_SECRET no está definido: no se verificará el reCAPTCHA");
}

const app = createApp({
  config,
  verifyIdToken: auth0Verifier({ domain: config.AUTH0_DOMAIN, clientId: config.AUTH0_CLIENT_ID }),
  verifyCaptcha: config.RECAPTCHA_SECRET ? recaptchaVerifier(config.RECAPTCHA_SECRET) : null,
});

const server = app.listen(config.PORT, config.HOST, () => {
  logger.info(`API escuchando en http://${config.HOST}:${config.PORT}`);
});

async function shutdown(signal) {
  logger.info(`${signal} recibido, cerrando`);
  server.close();
  await disconnectDB();
  process.exit(0);
}
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
