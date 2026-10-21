import { useState } from "react";
import { describe, expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import QuestionField from "./QuestionField.jsx";

function Controlled({ question, onValue }) {
  const [value, setValue] = useState(question.questionType === "checkbox" ? [] : "");
  return (
    <QuestionField
      question={question}
      index={0}
      value={value}
      onChange={(v) => {
        setValue(v);
        onValue(v);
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

  test("opción múltiple y texto", async () => {
    const onValue = vi.fn();
    render(
      <Controlled
        question={{ id: "r", questionText: "Color", questionType: "radio", options: [{ optionText: "Rojo" }, { optionText: "Azul" }] }}
        onValue={onValue}
      />,
    );
    await userEvent.click(screen.getByLabelText("Azul"));
    expect(onValue).toHaveBeenLastCalledWith("Azul");
  });

  test("muestra el aviso de obligatoria cuando hay error", () => {
    render(
      <QuestionField
        question={{ id: "t", questionText: "Nombre", questionType: "text", options: [], required: true }}
        index={2}
        value=""
        onChange={() => {}}
        error
      />,
    );
    expect(screen.getByText(/3. Nombre/)).toBeInTheDocument();
    expect(screen.getByText("La pregunta es requerida")).toBeInTheDocument();
  });
});
