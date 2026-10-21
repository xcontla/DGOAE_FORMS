/**
 * Cuenta cuántas veces se eligió cada opción de las preguntas de opción
 * múltiple y casillas. Las opciones que ya no existen se agregan al final.
 */
export function summarize(questions, submissions) {
  return questions
    .filter((q) => q.questionType === "radio" || q.questionType === "checkbox")
    .map((q) => {
      const counts = new Map(q.options.map((o) => [o.optionText, 0]));
      let answered = 0;
      for (const s of submissions) {
        const answer = s.answers.find((a) => a.questionId === q.id) ?? s.answers.find((a) => !a.questionId && a.question === q.questionText);
        const values = (Array.isArray(answer?.value) ? answer.value : [answer?.value]).filter(Boolean);
        if (values.length > 0) answered++;
        for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1);
      }
      return {
        question: q,
        answered,
        data: [...counts].map(([option, count]) => ({ option, count })),
      };
    });
}
