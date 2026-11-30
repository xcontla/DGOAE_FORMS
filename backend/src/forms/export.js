import ExcelJS from "exceljs";
import { formatAnswer, isQuestion } from "./logic.js";

const answerKey = (a) => (a.questionId ? `id:${a.questionId}` : `text:${a.question}`);
const gridKey = (key, row) => `${key}|${row}`;
const isGridValue = (v) => v != null && typeof v === "object" && !Array.isArray(v);

/**
 * Columnas de la tabla de respuestas: primero las preguntas actuales y luego
 * las que ya no existen pero tienen respuestas (p. ej. preguntas borradas).
 * Las cuadrículas llevan una columna por fila: "Pregunta [fila]".
 */
export function buildColumns(questions, submissions) {
  const columns = [];
  const known = new Set();
  const add = (key, header) => {
    if (known.has(key)) return;
    known.add(key);
    columns.push({ key, header });
  };

  const current = (questions ?? []).filter(isQuestion);
  for (const q of current) {
    if (q.questionType === "grid") {
      for (const r of q.rows ?? []) add(gridKey(`id:${q.id}`, r.text), `${q.questionText} [${r.text}]`);
    } else {
      add(`id:${q.id}`, q.questionText);
    }
  }
  const textToKey = new Map(current.map((q) => [q.questionText, `id:${q.id}`]));

  for (const s of submissions) {
    for (const a of s.answers) {
      const key = !a.questionId && textToKey.has(a.question) ? textToKey.get(a.question) : answerKey(a);
      if (isGridValue(a.value)) {
        for (const row of Object.keys(a.value)) add(gridKey(key, row), `${a.question} [${row}]`);
      } else if (!known.has(key) && !current.some((q) => q.questionType === "grid" && `id:${q.id}` === key)) {
        add(key, a.question);
      }
    }
  }
  return { columns, textToKey };
}

/** Respuestas de un envío indexadas por columna. */
export function rowValues(submission, textToKey) {
  const row = {};
  for (const a of submission.answers) {
    const key = !a.questionId && textToKey.has(a.question) ? textToKey.get(a.question) : answerKey(a);
    if (isGridValue(a.value)) {
      for (const [r, col] of Object.entries(a.value)) row[gridKey(key, r)] = col;
    } else {
      row[key] = formatAnswer(a.value);
    }
  }
  return row;
}

export async function buildWorkbook(form, submissions) {
  const { columns, textToKey } = buildColumns(form.questions, submissions);
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "DGOAE Forms";
  const sheet = workbook.addWorksheet("Respuestas");

  sheet.columns = [
    { header: "Fecha", key: "createdAt", width: 22 },
    ...columns.map((c) => ({ header: c.header, key: c.key, width: 30 })),
  ];
  sheet.getRow(1).font = { bold: true };

  for (const s of submissions) {
    sheet.addRow({ createdAt: s.createdAt, ...rowValues(s, textToKey) });
  }
  return workbook.xlsx.writeBuffer();
}
