import { badRequest } from "../lib/errors.js";
import { decrypt, encrypt } from "../lib/crypto.js";
import { MAX_TEXT_ANSWER } from "./schemas.js";

const isEmpty = (value) => (Array.isArray(value) ? value.length === 0 : value === "");

function normalizeValue(question, raw) {
  const options = new Set((question.options ?? []).map((o) => o.optionText));

  switch (question.questionType) {
    case "checkbox": {
      const list = raw === undefined ? [] : Array.isArray(raw) ? raw : [raw];
      const values = [...new Set(list.map((v) => String(v).trim()).filter(Boolean))];
      if (values.some((v) => !options.has(v))) {
        throw badRequest(`Opción inválida en "${question.questionText}"`);
      }
      return values;
    }
    case "radio": {
      const value = raw === undefined ? "" : String(Array.isArray(raw) ? raw[0] ?? "" : raw).trim();
      if (value && !options.has(value)) {
        throw badRequest(`Opción inválida en "${question.questionText}"`);
      }
      return value;
    }
    default: {
      const value = raw === undefined ? "" : String(Array.isArray(raw) ? raw.join(", ") : raw).trim();
      if (value.length > MAX_TEXT_ANSWER) {
        throw badRequest(`La respuesta a "${question.questionText}" es demasiado larga`);
      }
      return value;
    }
  }
}

/**
 * Valida las respuestas recibidas ({ [questionId]: valor }) contra las
 * preguntas del formulario. Ignora ids desconocidos y exige las obligatorias.
 */
export function validateAnswers(questions, input) {
  const missing = [];
  const answers = questions.map((question) => {
    const value = normalizeValue(question, input[question.id]);
    if (question.required && isEmpty(value)) missing.push(question.questionText);
    return { questionId: question.id, question: question.questionText, value };
  });

  if (missing.length > 0) {
    throw badRequest(`Faltan respuestas obligatorias: ${missing.join(", ")}`);
  }
  return answers;
}

/** Prepara los campos de `Submission` según si el formulario se cifra. */
export function sealAnswers(answers, encrypted, key) {
  return encrypted ? { encrypted: true, ciphertext: encrypt(answers, key) } : { encrypted: false, answers };
}

/** Recupera las respuestas de un documento `Submission`. */
export function openAnswers(submission, key) {
  return submission.encrypted ? decrypt(submission.ciphertext, key) : submission.answers ?? [];
}
