import { scaleRange } from "../lib/formLogic.js";

const CHARTED = new Set(["radio", "checkbox", "dropdown", "scale", "grid"]);
export const OTHER_LABEL = "Otro (texto libre)";

function findAnswer(submission, q) {
  return (
    submission.answers.find((a) => a.questionId === q.id) ??
    submission.answers.find((a) => !a.questionId && a.question === q.questionText)
  );
}

function choiceCounts(q, submissions) {
  const isScale = q.questionType === "scale";
  const categories = isScale
    ? (() => {
        const { min, max } = scaleRange(q);
        return Array.from({ length: max - min + 1 }, (_, i) => String(min + i));
      })()
    : q.options.map((o) => o.optionText);
  const counts = new Map(categories.map((c) => [c, 0]));
  const known = new Set(categories);
  let answered = 0;
  for (const s of submissions) {
    const value = findAnswer(s, q)?.value;
    const values = (Array.isArray(value) ? value : [value]).filter(Boolean);
    if (values.length > 0) answered++;
    for (const v of values) {
      // Lo escrito en "Otro" se agrupa; las opciones que ya no existen se agregan al final.
      const key = known.has(v) || !q.allowOther ? v : OTHER_LABEL;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }
  return { kind: "bars", answered, data: [...counts].map(([option, count]) => ({ option, count })) };
}

function gridCounts(q, submissions) {
  const rows = (q.rows ?? []).map((r) => r.text);
  const cols = q.options.map((o) => o.optionText);
  const table = rows.map((row) => ({ row, counts: Object.fromEntries(cols.map((c) => [c, 0])) }));
  let answered = 0;
  for (const s of submissions) {
    const value = findAnswer(s, q)?.value;
    if (!value || typeof value !== "object" || Array.isArray(value)) continue;
    if (Object.keys(value).length > 0) answered++;
    for (const entry of table) {
      const col = value[entry.row];
      if (col in entry.counts) entry.counts[col]++;
    }
  }
  return { kind: "grid", answered, columns: cols, rows: table };
}

/**
 * Conteos por pregunta para las gráficas del resumen: barras para opción
 * múltiple, casillas, listas y escalas; tabla para las cuadrículas.
 */
export function summarize(questions, submissions) {
  return questions
    .filter((q) => CHARTED.has(q.questionType))
    .map((q) => ({ question: q, ...(q.questionType === "grid" ? gridCounts(q, submissions) : choiceCounts(q, submissions)) }));
}
