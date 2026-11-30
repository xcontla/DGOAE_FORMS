import { describe, expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import FormRunner from "./FormRunner.jsx";

const questions = [
  { id: "nombre", questionText: "Nombre", questionType: "short", required: true, options: [] },
  {
    id: "est",
    questionText: "¿Eres estudiante?",
    questionType: "radio",
    branching: true,
    options: [
      { optionText: "Sí", goTo: "s-est" },
      { optionText: "No", goTo: "s-otro" },
    ],
  },
  { id: "s-est", questionText: "Estudiantes", questionType: "section", goTo: "submit", options: [] },
  { id: "plantel", questionText: "Plantel", questionType: "short", options: [] },
  { id: "s-otro", questionText: "Otras personas", questionType: "section", options: [] },
  { id: "ocupacion", questionText: "Ocupación", questionType: "short", required: true, options: [] },
];

describe("FormRunner", () => {
  test("no avanza si falta una obligatoria y muestra el resumen de errores", async () => {
    render(<FormRunner questions={questions} onSubmit={() => {}} />);
    await userEvent.click(screen.getByRole("button", { name: "Siguiente" }));
    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("1. Nombre: Esta pregunta es obligatoria");
    expect(alert).toHaveFocus();
    // El error desaparece al corregir.
    await userEvent.type(screen.getByRole("textbox", { name: /Nombre/ }), "Ana");
    expect(screen.queryByText("Esta pregunta es obligatoria")).not.toBeInTheDocument();
  });

  test("sigue los saltos y envía solo las respuestas del recorrido", async () => {
    const onSubmit = vi.fn();
    render(<FormRunner questions={questions} onSubmit={onSubmit} />);
    expect(screen.getByText("Página 1 de 2")).toBeInTheDocument();

    await userEvent.type(screen.getByRole("textbox", { name: /Nombre/ }), "Ana");
    await userEvent.click(screen.getByRole("radio", { name: "No" }));
    await userEvent.click(screen.getByRole("button", { name: "Siguiente" }));

    const heading = screen.getByRole("heading", { name: "Otras personas" });
    expect(heading).toHaveFocus();
    expect(screen.queryByText(/Plantel/)).not.toBeInTheDocument();

    // Regresar conserva lo escrito; cambiar la respuesta cambia el destino.
    await userEvent.click(screen.getByRole("button", { name: "Anterior" }));
    expect(screen.getByRole("textbox", { name: /Nombre/ })).toHaveValue("Ana");
    await userEvent.click(screen.getByRole("radio", { name: "Sí" }));
    await userEvent.click(screen.getByRole("button", { name: "Siguiente" }));
    expect(screen.getByRole("heading", { name: "Estudiantes" })).toBeInTheDocument();
    await userEvent.type(screen.getByRole("textbox", { name: /Plantel/ }), "ENP 6");
    await userEvent.click(screen.getByRole("button", { name: "Enviar respuesta" }));

    expect(onSubmit).toHaveBeenCalledWith({ nombre: "Ana", est: "Sí", plantel: "ENP 6" });
  });
});
