import { useState } from "react";
import { describe, expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import QuestionField from "./QuestionField.jsx";
import { OTHER_VALUE } from "../lib/formLogic.js";

function Controlled({ question, onValue, onOther = () => {} }) {
  const [value, setValue] = useState(question.questionType === "checkbox" ? [] : "");
  const [other, setOther] = useState("");
  return (
    <QuestionField
      question={question}
      number={1}
      value={value}
      otherText={other}
      onChange={(v) => {
        setValue(v);
        onValue(v);
      }}
      onOtherChange={(v) => {
        setOther(v);
        onOther(v);
      }}
    />
  );
}

describe("QuestionField", () => {
  test("casillas: marcar y desmarcar quita la opción correcta (opciones con comas)", async () => {
    const onValue = vi.fn();
    const question = {
      id: "q",
      questionText: "Frutas",
      questionType: "checkbox",
      options: [{ optionText: "Uva, roja" }, { optionText: "Pera" }, { optionText: "Mango" }],
    };
    render(<Controlled question={question} onValue={onValue} />);

    await userEvent.click(screen.getByLabelText("Uva, roja"));
    await userEvent.click(screen.getByLabelText("Mango"));
    await userEvent.click(screen.getByLabelText("Uva, roja"));
    expect(onValue).toHaveBeenLastCalledWith(["Mango"]);
  });

  test("opción múltiple: escribir en «Otro» lo selecciona", async () => {
    const onValue = vi.fn();
    const onOther = vi.fn();
    render(
      <Controlled
        question={{ id: "r", questionText: "Color", questionType: "radio", allowOther: true, options: [{ optionText: "Rojo" }] }}
        onValue={onValue}
        onOther={onOther}
      />,
    );
    await userEvent.type(screen.getByLabelText(/Otro, especifica/), "Verde");
    expect(onValue).toHaveBeenCalledWith(OTHER_VALUE);
    expect(onOther).toHaveBeenLastCalledWith("Verde");
  });

  test("el grupo de opciones usa fieldset/legend y la pregunta se nombra", () => {
    render(
      <Controlled
        question={{ id: "r", questionText: "Color", questionType: "radio", required: true, options: [{ optionText: "Rojo" }] }}
        onValue={() => {}}
      />,
    );
    expect(screen.getByRole("group", { name: /Color/ })).toBeInTheDocument();
    expect(screen.getByRole("radiogroup", { name: /Color/ })).toHaveAttribute("aria-required", "true");
  });

  test("texto: la etiqueta, el error y la ayuda quedan asociados al campo", () => {
    render(
      <QuestionField
        question={{ id: "t", questionText: "Correo", questionType: "email", options: [], required: true, description: "El institucional" }}
        number={3}
        value=""
        onChange={() => {}}
        error="Escribe un correo válido"
      />,
    );
    const input = screen.getByRole("textbox", { name: /3\. Correo/ });
    expect(input).toHaveAttribute("type", "email");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription(/El institucional.*Escribe un correo válido/);
  });

  test("escala: cada valor se anuncia con su etiqueta", async () => {
    const onValue = vi.fn();
    render(
      <Controlled
        question={{ id: "s", questionText: "Satisfacción", questionType: "scale", scaleMin: 1, scaleMax: 5, minLabel: "Nada", maxLabel: "Mucho", options: [] }}
        onValue={onValue}
      />,
    );
    await userEvent.click(screen.getByRole("radio", { name: "5 (Mucho)" }));
    expect(onValue).toHaveBeenLastCalledWith("5");
    expect(screen.getByRole("radio", { name: "1 (Nada)" })).toBeInTheDocument();
  });

  test("cuadrícula: responde por fila", async () => {
    const onValue = vi.fn();
    render(
      <Controlled
        question={{
          id: "g",
          questionText: "Opina",
          questionType: "grid",
          rows: [{ text: "Clases" }, { text: "Tutorías" }],
          options: [{ optionText: "Bien" }, { optionText: "Mal" }],
        }}
        onValue={onValue}
      />,
    );
    await userEvent.click(screen.getByRole("radio", { name: "Clases: Bien" }));
    await userEvent.click(screen.getByRole("radio", { name: "Tutorías: Mal" }));
    expect(onValue).toHaveBeenLastCalledWith({ Clases: "Bien", Tutorías: "Mal" });
  });

  test("imagen de la pregunta con texto alternativo", () => {
    render(
      <Controlled
        question={{ id: "i", questionText: "¿Qué ves?", questionType: "short", image: { id: "img-1", alt: "Mapa de CU" }, options: [] }}
        onValue={() => {}}
      />,
    );
    expect(screen.getByRole("img", { name: "Mapa de CU" })).toHaveAttribute("src", expect.stringContaining("/public/images/img-1"));
  });
});
