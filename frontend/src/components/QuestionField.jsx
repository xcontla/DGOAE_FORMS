import { Box, FormControl, FormLabel, Paper, Stack, Typography } from "@mui/material";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutlineOutlined";
import { visuallyHidden } from "../lib/a11y.js";
import QuestionImage from "./question/QuestionImage.jsx";
import { CheckboxField, RadioField } from "./question/ChoiceField.jsx";
import GridField from "./question/GridField.jsx";
import ScaleField from "./question/ScaleField.jsx";
import { DropdownField, TextInputField } from "./question/InputField.jsx";

// Tipos que se responden eligiendo entre varias opciones: van en un
// <fieldset> cuyo <legend> es el enunciado.
const GROUPED = new Set(["radio", "checkbox", "grid", "scale"]);

const FIELDS = {
  radio: RadioField,
  checkbox: CheckboxField,
  grid: GridField,
  scale: ScaleField,
  dropdown: DropdownField,
};

function Title({ number, question }) {
  return (
    <>
      {number != null && `${number}. `}
      {question.questionText}
      {question.required && (
        <>
          <Typography component="span" color="error" sx={{ ml: 0.5 }} aria-hidden>
            *
          </Typography>
          <Box component="span" sx={visuallyHidden}>
            (obligatoria)
          </Box>
        </>
      )}
    </>
  );
}

/**
 * Una pregunta lista para responder.
 * `value`: texto, arreglo (casillas) u objeto { fila: columna } (cuadrícula).
 * "Otro" se marca con OTHER_VALUE y su texto llega en `otherText`.
 * `error` es el mensaje a mostrar, o null.
 */
export default function QuestionField({ question: q, number, value, otherText, onChange, onOtherChange, error }) {
  const id = `q-${q.id}`;
  const ids = {
    inputId: `${id}-input`,
    labelId: `${id}-label`,
    describedBy: [q.description && `${id}-desc`, error && `${id}-error`].filter(Boolean).join(" ") || undefined,
  };
  const type = q.questionType ?? "text";
  const Field = FIELDS[type] ?? TextInputField;

  const input = (
    <Field
      question={q}
      value={value}
      otherText={otherText}
      onChange={onChange}
      onOtherChange={onOtherChange ?? (() => {})}
      error={error}
      ids={ids}
      labelId={ids.labelId}
    />
  );
  const details = (
    <>
      <QuestionImage image={q.image} />
      {q.description && (
        <Typography id={`${id}-desc`} variant="body2" color="text.secondary" sx={{ mb: 1, whiteSpace: "pre-line" }}>
          {q.description}
        </Typography>
      )}
    </>
  );

  return (
    <Paper id={id} sx={{ p: { xs: 2, sm: 3 }, border: 2, borderColor: error ? "error.main" : "transparent", scrollMarginTop: 16 }}>
      {GROUPED.has(type) ? (
        <FormControl component="fieldset" fullWidth error={Boolean(error)} aria-describedby={ids.describedBy}>
          <FormLabel
            id={ids.labelId}
            component="legend"
            sx={{ fontWeight: 600, color: "text.primary", mb: 1, "&.Mui-focused": { color: "text.primary" } }}
          >
            <Title number={number} question={q} />
          </FormLabel>
          {details}
          {input}
        </FormControl>
      ) : (
        <>
          <Typography id={ids.labelId} component="label" htmlFor={ids.inputId} sx={{ display: "block", fontWeight: 600, mb: 1 }}>
            <Title number={number} question={q} />
          </Typography>
          {details}
          {input}
        </>
      )}
      {error && (
        <Stack id={`${id}-error`} direction="row" spacing={0.5} sx={{ mt: 1, alignItems: "center", color: "error.main" }}>
          <ErrorOutlineIcon fontSize="small" aria-hidden />
          <Typography variant="body2">{error}</Typography>
        </Stack>
      )}
    </Paper>
  );
}
