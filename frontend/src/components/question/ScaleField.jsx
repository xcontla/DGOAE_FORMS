import { FormControlLabel, Radio, RadioGroup, Stack, Typography } from "@mui/material";
import { scaleRange } from "../../lib/formLogic.js";

/**
 * Escala lineal. Cada valor se anuncia con su etiqueta (p. ej. "5 (Mucho)").
 * En pantallas angostas las etiquetas van en una línea debajo de los números.
 */
export default function ScaleField({ question, value, onChange, labelId }) {
  const { min, max } = scaleRange(question);
  const values = Array.from({ length: max - min + 1 }, (_, i) => String(min + i));
  const label = (v) => {
    if (v === String(min) && question.minLabel) return `${v} (${question.minLabel})`;
    if (v === String(max) && question.maxLabel) return `${v} (${question.maxLabel})`;
    return v;
  };
  const side = { pb: 1.5, display: { xs: "none", sm: "block" } };
  const legend = [question.minLabel && `${min} = ${question.minLabel}`, question.maxLabel && `${max} = ${question.maxLabel}`]
    .filter(Boolean)
    .join(" · ");

  return (
    <>
      <Stack direction="row" sx={{ alignItems: "flex-end", flexWrap: "wrap", gap: 1 }}>
        {question.minLabel && (
          <Typography aria-hidden sx={{ ...side, mr: 1 }}>
            {question.minLabel}
          </Typography>
        )}
        <RadioGroup
          row
          aria-labelledby={labelId}
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
          sx={{ flexWrap: "wrap" }}
        >
          {values.map((v) => (
            <FormControlLabel
              key={v}
              value={v}
              labelPlacement="top"
              label={<span aria-hidden>{v}</span>}
              control={<Radio slotProps={{ input: { "aria-label": label(v) } }} />}
              sx={{ mx: 0.25 }}
            />
          ))}
        </RadioGroup>
        {question.maxLabel && (
          <Typography aria-hidden sx={{ ...side, ml: 1 }}>
            {question.maxLabel}
          </Typography>
        )}
      </Stack>
      {legend && (
        <Typography aria-hidden variant="body2" color="text.secondary" sx={{ display: { xs: "block", sm: "none" }, mt: 0.5 }}>
          {legend}
        </Typography>
      )}
    </>
  );
}
