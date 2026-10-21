import ExcelJS from "exceljs";

const answerKey = (a) => (a.questionId ? `id:${a.questionId}` : `text:${a.question}`);

/**
 * Columnas de la tabla de respuestas: primero las preguntas actuales y luego
 * las que ya no existen pero tienen respuestas (p. ej. preguntas borradas).
 */
export function buildColumns(questions, submissions) {
  const columns = questions.map((q) => ({ key: `id:${q.id}`, header: q.questionText }));
  const known = new Set(columns.map((c) => c.key));
  const textToKey = new Map(questions.map((q) => [q.questionText, `id:${q.id}`]));

  for (const s of submissions) {
    for (const a of s.answers) {
      const key = answerKey(a);
      if (known.has(key) || (!a.questionId && textToKey.has(a.question))) continue;
      known.add(key);
      columns.push({ key, header: a.question });
    }
  }
  return { columns, textToKey };
}

/** Respuestas de un envío indexadas por columna. */
export function rowValues(submission, textToKey) {
  const row = {};
  for (const a of submission.answers) {
    const key = !a.questionId && textToKey.has(a.question) ? textToKey.get(a.question) : answerKey(a);
    row[key] = Array.isArray(a.value) ? a.value.join(", ") : a.value;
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
