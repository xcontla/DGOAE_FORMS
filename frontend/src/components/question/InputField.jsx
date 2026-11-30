import { TextField } from "@mui/material";

const INPUT_PROPS = {
  short: { maxLength: 1000 },
  text: { maxLength: 10000 },
  email: { type: "email", autoComplete: "email", inputMode: "email", maxLength: 1000 },
  number: { inputMode: "decimal", maxLength: 50 },
  phone: { type: "tel", autoComplete: "tel", inputMode: "tel", maxLength: 20 },
  date: { type: "date" },
};

const HINTS = {
  email: "Ejemplo: nombre@dominio.mx",
  number: "Solo números",
  phone: "Solo números, con lada (10 dígitos)",
};

/** Atributos comunes que conectan el campo con su pregunta, descripción y error. */
const ariaProps = ({ inputId, labelId, describedBy, error, required }) => ({
  id: inputId,
  "aria-labelledby": labelId,
  "aria-describedby": describedBy,
  "aria-invalid": Boolean(error),
  "aria-required": Boolean(required),
});

/** Lista desplegable nativa: la más accesible con teclado y en celulares. */
export function DropdownField({ question, value, onChange, error, ids }) {
  return (
    <TextField
      select
      fullWidth
      variant="filled"
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value)}
      slotProps={{
        select: { native: true, inputProps: ariaProps({ ...ids, error, required: question.required }) },
      }}
    >
      <option value="">Elige una opción</option>
      {question.options.map((o, i) => (
        <option key={i} value={o.optionText}>
          {o.optionText}
        </option>
      ))}
    </TextField>
  );
}

/** Respuesta corta, párrafo, fecha, número, correo y teléfono. */
export function TextInputField({ question, value, onChange, error, ids }) {
  const type = question.questionType ?? "text";
  const hint = HINTS[type];
  const hintId = `${ids.inputId}-helper-text`;
  const describedBy = [ids.describedBy, hint ? hintId : null].filter(Boolean).join(" ") || undefined;
  return (
    <TextField
      fullWidth
      multiline={type === "text"}
      minRows={type === "text" ? 3 : undefined}
      variant="filled"
      placeholder={type === "date" ? undefined : "Tu respuesta"}
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value)}
      helperText={hint}
      slotProps={{
        htmlInput: {
          ...ariaProps({ ...ids, describedBy, error, required: question.required }),
          ...(INPUT_PROPS[type] ?? INPUT_PROPS.short),
        },
        formHelperText: { id: hintId },
      }}
      sx={type === "date" ? { maxWidth: 260 } : undefined}
    />
  );
}
