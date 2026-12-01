import {
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { scaleRange } from "../../lib/formLogic.js";

/** Rango y etiquetas de una escala lineal. */
export default function ScaleOptions({ question, update, disabled }) {
  const { min, max } = scaleRange(question);
  return (
    <Stack spacing={2}>
      <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
        <Select size="small" value={min} disabled={disabled} onChange={(e) => update({ scaleMin: e.target.value })} inputProps={{ "aria-label": "Valor mínimo" }}>
          {[0, 1].map((v) => (
            <MenuItem key={v} value={v}>
              {v}
            </MenuItem>
          ))}
        </Select>
        <Typography>a</Typography>
        <Select size="small" value={max} disabled={disabled} onChange={(e) => update({ scaleMax: e.target.value })} inputProps={{ "aria-label": "Valor máximo" }}>
          {[2, 3, 4, 5, 6, 7, 8, 9, 10].map((v) => (
            <MenuItem key={v} value={v}>
              {v}
            </MenuItem>
          ))}
        </Select>
      </Stack>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
        <TextField
          size="small"
          label={`Etiqueta para ${min} (opcional)`}
          placeholder="Ej. Nada de acuerdo"
          value={question.minLabel ?? ""}
          disabled={disabled}
          onChange={(e) => update({ minLabel: e.target.value })}
          slotProps={{ htmlInput: { maxLength: 100 } }}
        />
        <TextField
          size="small"
          label={`Etiqueta para ${max} (opcional)`}
          placeholder="Ej. Totalmente de acuerdo"
          value={question.maxLabel ?? ""}
          disabled={disabled}
          onChange={(e) => update({ maxLabel: e.target.value })}
          slotProps={{ htmlInput: { maxLength: 100 } }}
        />
      </Stack>
    </Stack>
  );
}
