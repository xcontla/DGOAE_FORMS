import { Checkbox, FormControlLabel, FormGroup, Radio, RadioGroup, Stack, TextField } from "@mui/material";
import { OTHER_VALUE } from "../../lib/formLogic.js";
import { OptionLabel } from "./QuestionImage.jsx";

/** Campo de texto de «Otro». Escribir en él marca la opción. */
function OtherInput({ question, selected, otherText, onOtherChange, onSelect }) {
  return (
    <TextField
      variant="standard"
      size="small"
      value={otherText ?? ""}
      placeholder="Escribe tu respuesta"
      onChange={(e) => {
        onOtherChange(e.target.value);
        if (!selected && e.target.value) onSelect();
      }}
      slotProps={{ htmlInput: { "aria-label": `Otro, especifica (${question.questionText})`, maxLength: 1000 } }}
      sx={{ ml: 1, flex: 1, minWidth: 160 }}
    />
  );
}

/** Opción múltiple: una sola respuesta. */
export function RadioField({ question, value, otherText, onChange, onOtherChange, labelId }) {
  return (
    <RadioGroup
      aria-labelledby={labelId}
      aria-required={Boolean(question.required)}
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value)}
    >
      {question.options.map((o, i) => (
        <FormControlLabel key={i} value={o.optionText} label={<OptionLabel option={o} />} control={<Radio />} />
      ))}
      {question.allowOther && (
        <Stack direction="row" sx={{ alignItems: "center" }}>
          <FormControlLabel value={OTHER_VALUE} label="Otro:" control={<Radio />} sx={{ mr: 0 }} />
          <OtherInput
            question={question}
            selected={value === OTHER_VALUE}
            otherText={otherText}
            onOtherChange={onOtherChange}
            onSelect={() => onChange(OTHER_VALUE)}
          />
        </Stack>
      )}
    </RadioGroup>
  );
}

/** Casillas: varias respuestas. */
export function CheckboxField({ question, value, otherText, onChange, onOtherChange }) {
  const selected = Array.isArray(value) ? value : [];
  const toggle = (option, checked) => onChange(checked ? [...selected, option] : selected.filter((v) => v !== option));
  return (
    <FormGroup>
      {question.options.map((o, i) => (
        <FormControlLabel
          key={i}
          label={<OptionLabel option={o} />}
          control={<Checkbox checked={selected.includes(o.optionText)} onChange={(e) => toggle(o.optionText, e.target.checked)} />}
        />
      ))}
      {question.allowOther && (
        <Stack direction="row" sx={{ alignItems: "center" }}>
          <FormControlLabel
            label="Otro:"
            sx={{ mr: 0 }}
            control={
              <Checkbox checked={selected.includes(OTHER_VALUE)} onChange={(e) => toggle(OTHER_VALUE, e.target.checked)} />
            }
          />
          <OtherInput
            question={question}
            selected={selected.includes(OTHER_VALUE)}
            otherText={otherText}
            onOtherChange={onOtherChange}
            onSelect={() => toggle(OTHER_VALUE, true)}
          />
        </Stack>
      )}
    </FormGroup>
  );
}
