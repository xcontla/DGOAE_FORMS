import { badRequest } from "../lib/errors.js";
import { decrypt, encrypt } from "../lib/crypto.js";
import { MAX_TEXT_ANSWER } from "./schemas.js";
import { OTHER_VALUE, formatError, isMissing, isQuestion, visibleQuestions } from "./logic.js";

const MAX_SHORT_ANSWER = 1000;

const asText = (raw) => (raw === undefined ? "" : String(Array.isArray(raw) ? raw[0] ?? "" : raw).trim());

function normalizeValue(question, raw) {
  const options = new Set((question.options ?? []).map((o) => o.optionText));
  const label = question.questionText;
  const invalid = () => badRequest(`Opción inválida en "${label}"`);
  const checkOther = (v) => {
    if (options.has(v)) return;
    if (!question.allowOther || v === OTHER_VALUE || v.length > MAX_SHORT_ANSWER) throw invalid();
  };

  switch (question.questionType) {
    case "checkbox": {
      const list = raw === undefined ? [] : Array.isArray(raw) ? raw : typeof raw === "object" ? [] : [raw];
      const values = [...new Set(list.map((v) => String(v).trim()).filter(Boolean))];
      values.forEach(checkOther);
      return values;
    }
    case "radio": {
      const value = asText(raw);
      if (value) checkOther(value);
      return value;
    }
    case "dropdown": {
      const value = asText(raw);
      if (value && !options.has(value)) throw invalid();
      return value;
    }
    case "grid": {
      if (raw === undefined) return {};
      if (typeof raw !== "object" || Array.isArray(raw)) throw invalid();
      const rows = new Set((question.rows ?? []).map((r) => r.text));
      const value = {};
      for (const [row, col] of Object.entries(raw)) {
        if (!rows.has(row) || !options.has(col)) throw invalid();
        value[row] = col;
      }
      return value;
    }
    default: {
      const value = raw === undefined ? "" : String(Array.isArray(raw) ? raw.join(", ") : raw).trim();
      const max = question.questionType === "text" ? MAX_TEXT_ANSWER : MAX_SHORT_ANSWER;
      if (value.length > max) throw badRequest(`La respuesta a "${label}" es demasiado larga`);
      const error = formatError(question, value);
      if (error) throw badRequest(`"${label}": ${error}`);
      return value;
    }
  }
}

/**
 * Valida las respuestas recibidas ({ [questionId]: valor }) contra las
 * preguntas del formulario. Solo cuenta las preguntas de las secciones por
 * las que pasó quien responde (según los saltos); ignora las demás y los ids
 * desconocidos, y exige las obligatorias.
 */
export function validateAnswers(items, input) {
  const missing = [];
  const answers = [];
  // El recorrido se calcula con los valores ya normalizados para que un valor
  // inválido no pueda desviar los saltos.
  const normalized = {};
  for (const question of items.filter(isQuestion)) {
    normalized[question.id] = normalizeValue(question, input[question.id]);
  }
  for (const question of visibleQuestions(items, normalized)) {
    const value = normalized[question.id];
    if (isMissing(question, value)) missing.push(question.questionText);
    answers.push({ questionId: question.id, question: question.questionText, value });
  }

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
