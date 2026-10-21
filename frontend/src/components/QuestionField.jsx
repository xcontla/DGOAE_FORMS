import { Checkbox, FormControlLabel, FormGroup, Paper, Radio, RadioGroup, TextField, Typography } from "@mui/material";

/**
 * Una pregunta lista para responder. `value` es texto (texto/opción múltiple)
 * o arreglo (casillas). Sin `onChange` se muestra como vista previa.
 */
export default function QuestionField({ question, index, value, onChange, error }) {
  const id = `q-${question.id ?? index}`;
  const preview = !onChange;
  const change = onChange ?? (() => {});

  let input;
  if (question.questionType === "checkbox") {
    const selected = Array.isArray(value) ? value : [];
    input = (
      <FormGroup>
        {question.options.map((o, i) => (
          <FormControlLabel
            key={i}
            label={o.optionText}
            control={
              <Checkbox
                checked={selected.includes(o.optionText)}
                onChange={(e) =>
                  change(e.target.checked ? [...selected, o.optionText] : selected.filter((v) => v !== o.optionText))
                }
              />
            }
          />
        ))}
      </FormGroup>
    );
  } else if (question.questionType === "radio") {
    input = (
      <RadioGroup aria-labelledby={id} value={value ?? ""} onChange={(e) => change(e.target.value)}>
        {question.options.map((o, i) => (
          <FormControlLabel key={i} value={o.optionText} label={o.optionText} control={<Radio />} />
        ))}
      </RadioGroup>
    );
  } else {
    input = (
      <TextField
        fullWidth
        multiline
        minRows={1}
        variant="filled"
        placeholder="Tu respuesta"
        value={value ?? ""}
        onChange={(e) => change(e.target.value)}
        slotProps={{ htmlInput: { "aria-labelledby": id, maxLength: 10000, readOnly: preview } }}
      />
    );
  }

  return (
    <Paper sx={{ p: 3, border: 1, borderColor: error ? "error.main" : "transparent" }}>
      <Typography id={id} sx={{ fontWeight: 600, mb: 1 }}>
        {index + 1}. {question.questionText}
        {question.required && (
          <Typography component="span" color="error" sx={{ ml: 0.5 }} aria-label="obligatoria">
            *
          </Typography>
        )}
      </Typography>
      {input}
      {error && (
        <Typography color="error" variant="body2" sx={{ mt: 1 }}>
          La pregunta es requerida
        </Typography>
      )}
    </Paper>
  );
}
