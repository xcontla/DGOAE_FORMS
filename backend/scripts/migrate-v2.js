/**
 * Migra los datos de la versión anterior al esquema v2.
 *
 *   npm run migrate                         # simulación: solo muestra el reporte
 *   npm run migrate -- --apply              # escribe los cambios
 *   npm run migrate -- --apply --allow-external-owners
 *                                           # además agrega a la lista de permitidos
 *                                           # a los dueños con correo no institucional
 *
 * Qué hace:
 *  1. forms: correo del dueño en minúsculas, id estable en cada pregunta, y copia
 *     `gid`/`enable`/`isEncrypted` desde "allaccesses" (publicId/enabled).
 *  2. responses -> submissions: un documento por respuesta. Descifra los valores
 *     de CryptoJS con LEGACY_ENCRYPT_KEY y los vuelve a cifrar con ENCRYPTION_KEY
 *     (AES-256-GCM) si el formulario está cifrado.
 *
 * No borra ni modifica "allaccesses" ni "responses": quedan como respaldo.
 * Es idempotente: se puede ejecutar varias veces sin duplicar respuestas.
 */
import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import config from "../src/config.js";
import { connectDB, disconnectDB } from "../src/db.js";
import Form from "../src/models/Form.js";
import Submission from "../src/models/Submission.js";
import AllowedEmail from "../src/models/AllowedEmail.js";
import { decryptLegacy, encrypt, isLegacyCipher } from "../src/lib/crypto.js";
import { isInstitutionalEmail } from "../src/auth/access.js";

/** Plan de cambios para la colección "forms". */
export function planForms(forms, accesses) {
  const accessById = new Map(accesses.map((a) => [a.IdPregunta, a]));
  const seen = new Set();
  const updates = [];
  const duplicates = [];

  for (const form of forms) {
    if (seen.has(form.IdPregunta)) {
      duplicates.push(form.IdPregunta);
      continue;
    }
    seen.add(form.IdPregunta);

    const access = accessById.get(form.IdPregunta);
    const set = {
      email: String(form.email ?? "").trim().toLowerCase(),
      questions: (form.questions ?? []).map((q) => (q?.id ? q : { ...q, id: randomUUID() })),
    };
    // Solo la primera vez: después estos campos los controla la app.
    if (!form.publicId) {
      set.publicId = access?.gid ?? randomUUID();
      set.enabled = access?.enable === true;
      set.isEncrypted = access?.isEncrypted ?? form.isEncrypted ?? false;
    }
    updates.push({ _id: form._id, set, merged: { ...form, ...set } });
  }
  return { updates, duplicates };
}

/** Convierte un objeto { textoPregunta: valor } del formato anterior. */
export function convertLegacyResponse(response, questions, legacyKey) {
  let hadCipher = false;
  const answers = Object.entries(response ?? {}).map(([text, raw]) => {
    const question = questions.find((q) => q.questionText === text);
    let value = raw;
    if (isLegacyCipher(value)) {
      hadCipher = true;
      value = decryptLegacy(value, legacyKey);
    }
    if (question?.questionType === "checkbox" && typeof value === "string") {
      value = value
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean);
    } else if (value === null || value === undefined) {
      value = "";
    } else if (typeof value !== "string" && !Array.isArray(value)) {
      value = String(value);
    }
    return { questionId: question?.id ?? null, question: text, value };
  });
  return { answers, hadCipher };
}

/**
 * Ejecuta la migración sobre la conexión actual de mongoose.
 * @returns {{ applied: boolean, created: number, errors: string[] }}
 */
export async function migrate({ apply = false, allowExternal = false, log = console.log } = {}) {
  const APPLY = apply;
  const db = mongoose.connection.db;

  const forms = await db.collection("forms").find().toArray();
  const accesses = await db.collection("allaccesses").find().toArray();
  const legacyResponses = await db.collection("responses").find().toArray();

  const { updates, duplicates } = planForms(forms, accesses);
  const formByPublicId = new Map(updates.map((u) => [u.merged.publicId, u.merged]));

  const externalOwners = [
    ...new Set(updates.map((u) => u.set.email).filter((e) => !isInstitutionalEmail(e, config.ALLOWED_EMAIL_DOMAINS))),
  ];
  const invalidOwners = externalOwners.filter((e) => !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e));

  const existingRefs = new Set(
    (await Submission.find({ legacyRef: { $exists: true } }, { legacyRef: 1 }).lean()).map((s) => s.legacyRef),
  );

  const submissions = [];
  const errors = [];
  let orphanDocs = 0;
  let alreadyMigrated = 0;
  let unmatchedAnswers = 0;

  for (const doc of legacyResponses) {
    const form = formByPublicId.get(doc.gid);
    if (!form) {
      orphanDocs++;
      continue;
    }
    for (const [index, response] of (doc.responses ?? []).entries()) {
      const legacyRef = `${doc._id}:${index}`;
      if (existingRefs.has(legacyRef)) {
        alreadyMigrated++;
        continue;
      }
      try {
        if (!config.LEGACY_ENCRYPT_KEY && Object.values(response ?? {}).some(isLegacyCipher)) {
          throw new Error("Hay respuestas cifradas y LEGACY_ENCRYPT_KEY no está definido");
        }
        const { answers, hadCipher } = convertLegacyResponse(response, form.questions, config.LEGACY_ENCRYPT_KEY);
        unmatchedAnswers += answers.filter((a) => !a.questionId).length;
        const encrypted = form.isEncrypted === true || hadCipher;
        submissions.push({
          formId: form.IdPregunta,
          encrypted,
          ...(encrypted ? { ciphertext: encrypt(answers, config.ENCRYPTION_KEY) } : { answers }),
          legacyRef,
          createdAt: doc._id.getTimestamp(),
        });
      } catch (err) {
        errors.push(`${legacyRef} (formulario ${form.IdPregunta}): ${err.message}`);
      }
    }
  }

  log("\n=== Migración v2", APPLY ? "(APLICANDO)" : "(simulación)", "===");
  log(`Formularios a actualizar:        ${updates.length}`);
  log(`IdPregunta duplicados (omitidos): ${duplicates.length}`, duplicates.length ? duplicates : "");
  log(`Documentos de respuestas:        ${legacyResponses.length}`);
  log(`  sin formulario (huérfanos):    ${orphanDocs}`);
  log(`Respuestas nuevas a crear:       ${submissions.length}`);
  log(`  ya migradas antes:             ${alreadyMigrated}`);
  log(`  respuestas sin pregunta actual: ${unmatchedAnswers} (se conservan con su texto)`);
  log(`Errores de descifrado:           ${errors.length}`);
  errors.slice(0, 20).forEach((e) => log(`  - ${e}`));
  log(`Dueños con correo externo:       ${externalOwners.length}`);
  externalOwners.forEach((e) => log(`  - ${e}`));
  if (invalidOwners.length) {
    log("  ⚠ No parecen correos (revísalos a mano):", invalidOwners);
  }

  if (!APPLY) {
    log("\nSimulación terminada. Ejecuta con --apply para escribir los cambios.");
    return { applied: false, created: submissions.length, errors };
  }
  if (errors.length > 0) {
    log("\nHay errores de descifrado: no se escribió nada. Revisa LEGACY_ENCRYPT_KEY.");
    return { applied: false, created: 0, errors };
  }

  for (const u of updates) {
    await db.collection("forms").updateOne({ _id: u._id }, { $set: u.set });
  }
  if (submissions.length > 0) {
    await Submission.collection.insertMany(submissions, { ordered: false });
  }
  if (allowExternal) {
    for (const email of externalOwners.filter((e) => !invalidOwners.includes(e))) {
      await AllowedEmail.updateOne(
        { email },
        { $setOnInsert: { email, note: "Dueño existente (migración v2)", addedBy: "migracion" } },
        { upsert: true },
      );
    }
  }
  await Form.syncIndexes();
  await Submission.syncIndexes();
  await AllowedEmail.syncIndexes();

  log("\nMigración aplicada.");
  return { applied: true, created: submissions.length, errors };
}

if (import.meta.main) {
  const args = new Set(process.argv.slice(2));
  await connectDB(config.MONGO_URI);
  try {
    const result = await migrate({ apply: args.has("--apply"), allowExternal: args.has("--allow-external-owners") });
    if (result.errors.length > 0) process.exitCode = 1;
  } finally {
    await disconnectDB();
  }
}
