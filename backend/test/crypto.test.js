import "./setup.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import CryptoJS from "crypto-js";
import { decrypt, decryptLegacy, encrypt, isLegacyCipher } from "../src/lib/crypto.js";

const key = randomBytes(32).toString("base64");

test("encrypt/decrypt conserva el valor", () => {
  const value = [{ questionId: "a", question: "¿Nombre?", value: ["Sí", "No"] }];
  const token = encrypt(value, key);
  assert.match(token, /^v1\./);
  assert.deepEqual(decrypt(token, key), value);
});

test("decrypt rechaza datos alterados u otra llave", () => {
  const token = encrypt("secreto", key);
  // Se altera un carácter intermedio: los últimos de un base64 pueden ser bits de relleno.
  const i = token.length - 8;
  const tampered = token.slice(0, i) + (token[i] === "A" ? "B" : "A") + token.slice(i + 1);
  assert.throws(() => decrypt(tampered, key));
  assert.throws(() => decrypt(token, randomBytes(32).toString("base64")));
});

test("decryptLegacy lee lo que cifraba el frontend anterior", () => {
  const passphrase = "@DGOAE-legacy";
  const cipher = CryptoJS.AES.encrypt(JSON.stringify("Pizza, con piña"), passphrase).toString();
  assert.ok(isLegacyCipher(cipher));
  assert.equal(decryptLegacy(cipher, passphrase), "Pizza, con piña");
  assert.throws(() => decryptLegacy(cipher, "otra-llave"));
});

test("isLegacyCipher no confunde texto normal", () => {
  assert.equal(isLegacyCipher("Hola"), false);
  assert.equal(isLegacyCipher(undefined), false);
});
