import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import CryptoJS from "crypto-js";

// Formato: "v1.<base64url(iv | tag | ciphertext)>". El prefijo identifica la
// llave para poder rotarla en el futuro sin perder datos.
const KEY_ID = "v1";
const IV_BYTES = 12;
const TAG_BYTES = 16;

function toKey(base64Key) {
  const key = Buffer.from(base64Key, "base64");
  if (key.length !== 32) throw new Error("La llave de cifrado debe ser de 32 bytes");
  return key;
}

/** Cifra cualquier valor serializable a JSON con AES-256-GCM. */
export function encrypt(value, base64Key) {
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv("aes-256-gcm", toKey(base64Key), iv);
  const data = Buffer.concat([cipher.update(JSON.stringify(value), "utf8"), cipher.final()]);
  const payload = Buffer.concat([iv, cipher.getAuthTag(), data]);
  return `${KEY_ID}.${payload.toString("base64url")}`;
}

/** Descifra un valor producido por `encrypt`. Lanza error si fue alterado. */
export function decrypt(token, base64Key) {
  const [keyId, body] = String(token).split(".");
  if (keyId !== KEY_ID || !body) throw new Error("Formato de cifrado desconocido");
  const payload = Buffer.from(body, "base64url");
  const iv = payload.subarray(0, IV_BYTES);
  const tag = payload.subarray(IV_BYTES, IV_BYTES + TAG_BYTES);
  const data = payload.subarray(IV_BYTES + TAG_BYTES);
  const decipher = createDecipheriv("aes-256-gcm", toKey(base64Key), iv);
  decipher.setAuthTag(tag);
  const text = Buffer.concat([decipher.update(data), decipher.final()]).toString("utf8");
  return JSON.parse(text);
}

// --- Formato anterior (CryptoJS en el navegador) ---------------------------

/** Los textos de CryptoJS con contraseña empiezan con "Salted__" en base64. */
export function isLegacyCipher(value) {
  return typeof value === "string" && value.startsWith("U2FsdGVkX1");
}

/**
 * Descifra un valor cifrado por el frontend anterior con
 * `CryptoJS.AES.encrypt(JSON.stringify(valor), llave)`.
 */
export function decryptLegacy(cipherText, passphrase) {
  const text = CryptoJS.AES.decrypt(cipherText, passphrase).toString(CryptoJS.enc.Utf8);
  if (!text) throw new Error("No se pudo descifrar el valor con la llave anterior");
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}
