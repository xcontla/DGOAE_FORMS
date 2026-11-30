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

  test("agrupa «Otro», cuenta escalas y cuadrículas, ignora secciones", () => {
    const items = [
      { id: "s", questionText: "Sección", questionType: "section", options: [] },
      { id: "r", questionText: "Color", questionType: "radio", allowOther: true, options: [{ optionText: "Rojo" }] },
      { id: "e", questionText: "Escala", questionType: "scale", scaleMin: 1, scaleMax: 3, options: [] },
      {
        id: "g",
        questionText: "Opina",
        questionType: "grid",
        rows: [{ text: "Clases" }, { text: "Tutorías" }],
        options: [{ optionText: "Bien" }, { optionText: "Mal" }],
      },
    ];
    const submissions = [
      { answers: [{ questionId: "r", value: "Verde" }, { questionId: "e", value: "3" }, { questionId: "g", value: { Clases: "Bien", Tutorías: "Mal" } }] },
      { answers: [{ questionId: "r", value: "Morado" }, { questionId: "e", value: "3" }, { questionId: "g", value: { Clases: "Bien" } }] },
    ];
    const [color, escala, grid] = summarize(items, submissions);
    expect(color.data).toEqual([
      { option: "Rojo", count: 0 },
      { option: "Otro (texto libre)", count: 2 },
    ]);
    expect(escala.data).toEqual([
      { option: "1", count: 0 },
      { option: "2", count: 0 },
      { option: "3", count: 2 },
    ]);
    expect(grid).toMatchObject({
      kind: "grid",
      answered: 2,
      rows: [
        { row: "Clases", counts: { Bien: 2, Mal: 0 } },
        { row: "Tutorías", counts: { Bien: 0, Mal: 1 } },
      ],
    });
  });
});
