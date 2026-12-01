// Reglas de los formularios que comparten el backend y el frontend.
//
// IMPORTANTE: este archivo existe dos veces, con el mismo contenido:
//   backend/src/forms/logic.js  y  frontend/src/lib/formLogic.js
// Si cambias uno, copia el otro. Una prueba del backend verifica que coincidan.
//
// Un formulario es una lista de elementos (`questions`). Los elementos de tipo
// "section" no se responden: inician una página nueva con su título y
// descripción. Lo que va antes de la primera sección es la primera página.

export const QUESTION_TYPES = [
  "short", // respuesta corta
  "text", // párrafo
  "radio", // opción múltiple
  "checkbox", // casillas
  "dropdown", // lista desplegable
  "scale", // escala lineal
  "grid", // cuadrícula de opción múltiple
  "date",
  "number",
  "email",
  "phone",
  "section",
];

export const CHOICE_TYPES = ["radio", "checkbox", "dropdown"];
/** Tipos cuyas opciones pueden enviar a otra sección. */
export const BRANCHING_TYPES = ["radio", "dropdown"];
/** Tipos que aceptan la opción "Otro" con texto libre. */
export const OTHER_TYPES = ["radio", "checkbox"];

export const NEXT = "next";
export const SUBMIT = "submit";

/** Valor que el navegador usa mientras "Otro" está marcado; nunca se guarda. */
export const OTHER_VALUE = "__otro__";
export const otherKey = (questionId) => `${questionId}::otro`;

export const SCALE_LIMITS = { min: [0, 1], max: [2, 10] };

export const isSection = (item) => item?.questionType === "section";
export const isQuestion = (item) => Boolean(item) && !isSection(item);

/** Divide los elementos en páginas: [{ section, questions }]. */
export function splitPages(items) {
  const pages = [];
  let current = { section: null, questions: [] };
  for (const item of items ?? []) {
    if (isSection(item)) {
      if (current.section || current.questions.length > 0) pages.push(current);
      current = { section: item, questions: [] };
    } else {
      current.questions.push(item);
    }
  }
  pages.push(current);
  return pages;
}

function resolveTarget(pages, goTo, fallback) {
  if (goTo === SUBMIT) return SUBMIT;
  if (!goTo || goTo === NEXT) return fallback;
  const index = pages.findIndex((p) => p.section?.id === goTo);
  return index === -1 ? fallback : index;
}

/**
 * Página que sigue a `index` según las respuestas: la opción elegida en una
 * pregunta con saltos manda; si no, el destino de la sección; si no, la
 * siguiente. Devuelve un índice o SUBMIT.
 */
export function nextPage(pages, index, answers) {
  const fallback = index + 1 < pages.length ? index + 1 : SUBMIT;
  let target = resolveTarget(pages, pages[index]?.section?.goTo, fallback);
  for (const q of pages[index]?.questions ?? []) {
    if (!q.branching || !BRANCHING_TYPES.includes(q.questionType)) continue;
    const option = (q.options ?? []).find((o) => o.optionText === answers?.[q.id]);
    if (option) target = resolveTarget(pages, option.goTo, fallback);
  }
  return target;
}

/** Páginas que recorre quien responde, en orden. Un salto hacia atrás termina el recorrido. */
export function pagePath(pages, answers) {
  const path = [0];
  const seen = new Set(path);
  for (let i = 0; ; ) {
    const next = nextPage(pages, i, answers);
    if (next === SUBMIT || seen.has(next)) return path;
    path.push(next);
    seen.add(next);
    i = next;
  }
}

/** Preguntas que quien responde llegó a ver con estas respuestas. */
export function visibleQuestions(items, answers) {
  const pages = splitPages(items);
  return pagePath(pages, answers).flatMap((i) => pages[i].questions);
}

export const isEmptyValue = (value) => {
  if (value == null) return true;
  if (Array.isArray(value)) return value.length === 0;
  if (typeof value === "object") return Object.keys(value).length === 0;
  return String(value).trim() === "";
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NUMBER = /^-?\d+([.,]\d+)?$/;
const PHONE = /^\+?[\d\s().-]{7,20}$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

function validDate(value) {
  if (!DATE.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(value);
}

export function scaleRange(q) {
  const min = SCALE_LIMITS.min.includes(Number(q.scaleMin)) ? Number(q.scaleMin) : 1;
  const max = Number(q.scaleMax) >= 2 && Number(q.scaleMax) <= 10 ? Number(q.scaleMax) : 5;
  return { min, max };
}

/**
 * Mensaje de error de formato para un valor ya capturado, o null. No revisa
 * si la pregunta es obligatoria (eso lo hace `questionError`).
 */
export function formatError(q, value) {
  if (isEmptyValue(value)) return null;
  const text = String(value).trim();
  switch (q.questionType) {
    case "email":
      return EMAIL.test(text) ? null : "Escribe un correo válido, por ejemplo nombre@dominio.mx";
    case "number":
      return NUMBER.test(text) ? null : "Escribe solo un número, por ejemplo 25 o 3.5";
    case "phone":
      return PHONE.test(text) && text.replace(/\D/g, "").length >= 7
        ? null
        : "Escribe un teléfono válido, solo números (al menos 7 dígitos)";
    case "date":
      return validDate(text) ? null : "Escribe una fecha válida";
    case "scale": {
      const { min, max } = scaleRange(q);
      const n = Number(text);
      return Number.isInteger(n) && n >= min && n <= max ? null : `Elige un valor entre ${min} y ${max}`;
    }
    default:
      return null;
  }
}

/** ¿Falta responder esta pregunta obligatoria? En cuadrículas, cada fila cuenta. */
export function isMissing(q, value) {
  if (!q.required) return false;
  if (q.questionType === "grid") return (q.rows ?? []).some((r) => isEmptyValue(value?.[r.text]));
  return isEmptyValue(value);
}

/**
 * Error de una pregunta tal como la tiene el navegador (con "Otro" sin
 * sustituir). Devuelve un mensaje o null.
 */
export function questionError(q, answers) {
  const value = answers?.[q.id];
  const usesOther = value === OTHER_VALUE || (Array.isArray(value) && value.includes(OTHER_VALUE));
  if (usesOther && isEmptyValue(answers?.[otherKey(q.id)])) return "Escribe tu respuesta en «Otro»";
  if (isMissing(q, value)) {
    return q.questionType === "grid" ? "Responde todas las filas" : "Esta pregunta es obligatoria";
  }
  return formatError(q, value);
}

/** Sustituye "Otro" por el texto escrito. */
export function resolveOther(q, answers) {
  const value = answers?.[q.id];
  const other = String(answers?.[otherKey(q.id)] ?? "").trim();
  if (value === OTHER_VALUE) return other;
  if (Array.isArray(value)) return value.map((v) => (v === OTHER_VALUE ? other : v)).filter(Boolean);
  return value;
}

/** Respuestas que se envían: solo las preguntas del recorrido, con "Otro" ya sustituido. */
export function buildSubmission(items, answers) {
  const payload = {};
  for (const q of visibleQuestions(items, answers)) {
    const value = resolveOther(q, answers);
    if (!isEmptyValue(value)) payload[q.id] = value;
  }
  return payload;
}

/** Texto legible de una respuesta guardada. */
export function formatAnswer(value) {
  if (value == null) return "";
  if (Array.isArray(value)) return value.join(", ");
  if (typeof value === "object") {
    return Object.entries(value)
      .map(([row, col]) => `${row}: ${col}`)
      .join("; ");
  }
  return String(value);
}
