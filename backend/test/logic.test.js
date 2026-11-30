import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  OTHER_VALUE,
  SUBMIT,
  buildSubmission,
  formatAnswer,
  formatError,
  otherKey,
  pagePath,
  questionError,
  splitPages,
  visibleQuestions,
} from "../src/forms/logic.js";

const q = (id, extra = {}) => ({ id, questionText: id, questionType: "short", options: [], ...extra });
const section = (id, extra = {}) => ({ id, questionText: `Sección ${id}`, questionType: "section", ...extra });

// Inicio → (¿Eres estudiante? Sí → A, No → B) ; A → fin ; B → fin
const branching = [
  q("nombre"),
  q("estudiante", {
    questionType: "radio",
    branching: true,
    options: [
      { optionText: "Sí", goTo: "A" },
      { optionText: "No", goTo: "B" },
    ],
  }),
  section("A", { goTo: SUBMIT }),
  q("plantel", { required: true }),
  section("B"),
  q("ocupacion", { required: true }),
];

describe("lógica compartida", () => {
  test("el archivo del frontend es idéntico al del backend", async () => {
    const backend = await readFile(new URL("../src/forms/logic.js", import.meta.url), "utf8");
    const frontend = await readFile(new URL("../../frontend/src/lib/formLogic.js", import.meta.url), "utf8");
    assert.equal(frontend.replace(/\r\n/g, "\n"), backend.replace(/\r\n/g, "\n"));
  });

  test("splitPages: sin secciones hay una sola página", () => {
    const pages = splitPages([q("a"), q("b")]);
    assert.equal(pages.length, 1);
    assert.equal(pages[0].section, null);
  });

  test("splitPages: una sección al inicio no deja una página vacía", () => {
    const pages = splitPages([section("s1"), q("a"), section("s2"), q("b")]);
    assert.deepEqual(
      pages.map((p) => [p.section?.id, p.questions.map((x) => x.id)]),
      [
        ["s1", ["a"]],
        ["s2", ["b"]],
      ],
    );
  });

  test("los saltos por respuesta eligen la sección", () => {
    const pages = splitPages(branching);
    assert.deepEqual(pagePath(pages, { estudiante: "Sí" }), [0, 1]);
    assert.deepEqual(pagePath(pages, { estudiante: "No" }), [0, 2]);
    // Sin responder: sigue el orden y la sección A termina el formulario.
    assert.deepEqual(pagePath(pages, {}), [0, 1]);
  });

  test("un salto hacia atrás termina el recorrido en lugar de repetir", () => {
    const items = [q("a"), section("s0"), q("b"), section("s1", { goTo: "s0" }), q("c")];
    const pages = splitPages(items);
    assert.deepEqual(pagePath(pages, {}), [0, 1, 2]);
  });

  test("visibleQuestions y buildSubmission solo incluyen el recorrido", () => {
    const answers = { nombre: "Ana", estudiante: "No", plantel: "CCH", ocupacion: "Docente" };
    assert.deepEqual(
      visibleQuestions(branching, answers).map((x) => x.id),
      ["nombre", "estudiante", "ocupacion"],
    );
    assert.deepEqual(buildSubmission(branching, answers), { nombre: "Ana", estudiante: "No", ocupacion: "Docente" });
  });

  test("buildSubmission sustituye la opción Otro", () => {
    const items = [
      q("r", { questionType: "radio", allowOther: true, options: [{ optionText: "A" }] }),
      q("c", { questionType: "checkbox", allowOther: true, options: [{ optionText: "A" }] }),
    ];
    const answers = { r: OTHER_VALUE, [otherKey("r")]: " Mío ", c: ["A", OTHER_VALUE], [otherKey("c")]: "Extra" };
    assert.deepEqual(buildSubmission(items, answers), { r: "Mío", c: ["A", "Extra"] });
  });

  test("questionError: obligatoria, Otro vacío, cuadrícula y formatos", () => {
    assert.match(questionError(q("a", { required: true }), {}), /obligatoria/);
    assert.match(questionError(q("r", { questionType: "radio" }), { r: OTHER_VALUE }), /Otro/);
    const grid = q("g", { questionType: "grid", required: true, rows: [{ text: "x" }, { text: "y" }] });
    assert.match(questionError(grid, { g: { x: "1" } }), /todas las filas/);
    assert.equal(questionError(grid, { g: { x: "1", y: "2" } }), null);
    assert.match(formatError({ questionType: "email" }, "ana@"), /correo/);
    assert.equal(formatError({ questionType: "email" }, "ana@unam.mx"), null);
    assert.equal(formatError({ questionType: "number" }, "3.5"), null);
    assert.match(formatError({ questionType: "number" }, "tres"), /número/);
    assert.equal(formatError({ questionType: "phone" }, "55 1234 5678"), null);
    assert.match(formatError({ questionType: "phone" }, "123"), /teléfono/);
    assert.equal(formatError({ questionType: "date" }, "2026-02-28"), null);
    assert.match(formatError({ questionType: "date" }, "2026-02-30"), /fecha/);
    assert.equal(formatError({ questionType: "scale", scaleMin: 0, scaleMax: 10 }, "0"), null);
    assert.match(formatError({ questionType: "scale" }, "6"), /entre 1 y 5/);
  });

  test("formatAnswer", () => {
    assert.equal(formatAnswer(["a", "b"]), "a, b");
    assert.equal(formatAnswer({ Fila: "Sí", Otra: "No" }), "Fila: Sí; Otra: No");
    assert.equal(formatAnswer(undefined), "");
  });
});
