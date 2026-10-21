import { describe, expect, test } from "vitest";
import { summarize } from "./summary.js";

const questions = [
  { id: "q1", questionText: "Color", questionType: "radio", options: [{ optionText: "Rojo" }, { optionText: "Azul" }] },
  { id: "q2", questionText: "Frutas", questionType: "checkbox", options: [{ optionText: "Uva" }, { optionText: "Pera" }] },
  { id: "q3", questionText: "Nombre", questionType: "text", options: [] },
];

describe("summarize", () => {
  test("cuenta opciones de radio y casillas, ignora texto", () => {
    const submissions = [
      { answers: [{ questionId: "q1", value: "Rojo" }, { questionId: "q2", value: ["Uva", "Pera"] }] },
      { answers: [{ questionId: "q1", value: "Rojo" }, { questionId: "q2", value: [] }] },
      // Respuesta migrada sin id de pregunta: se relaciona por el texto.
      { answers: [{ questionId: null, question: "Color", value: "Azul" }] },
    ];
    const result = summarize(questions, submissions);

    expect(result.map((r) => r.question.id)).toEqual(["q1", "q2"]);
    expect(result[0]).toMatchObject({ answered: 3, data: [{ option: "Rojo", count: 2 }, { option: "Azul", count: 1 }] });
    expect(result[1]).toMatchObject({ answered: 1, data: [{ option: "Uva", count: 1 }, { option: "Pera", count: 1 }] });
  });

  test("conserva opciones que ya no existen en la pregunta", () => {
    const [color] = summarize(questions, [{ answers: [{ questionId: "q1", value: "Verde" }] }]);
    expect(color.data).toContainEqual({ option: "Verde", count: 1 });
  });
});
