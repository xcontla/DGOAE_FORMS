import { Box, Stack, Typography } from "@mui/material";
import RadioButtonUncheckedIcon from "@mui/icons-material/RadioButtonUnchecked";
import { MAX_OPTIONS, MAX_ROWS } from "./types.js";
import ListEditor from "./ListEditor.jsx";

/** Filas y columnas de una cuadrícula. */
export default function GridOptions({ question, update, disabled }) {
  const rows = question.rows ?? [];
  const cols = question.options;
  return (
    <Stack direction={{ xs: "column", sm: "row" }} spacing={3}>
      <Box sx={{ flex: 1 }}>
        <Typography variant="subtitle2" sx={{ mb: 0.5 }}>
          Filas (afirmaciones)
        </Typography>
        <ListEditor
          items={rows}
          label="Fila"
          getText={(r) => r.text}
          setText={(i, text) => update({ rows: rows.map((r, j) => (j === i ? { text } : r)) })}
          onRemove={(i) => update({ rows: rows.filter((_, j) => j !== i) })}
          onAdd={() => update({ rows: [...rows, { text: `Fila ${rows.length + 1}` }] })}
          addLabel="Agregar fila"
          max={MAX_ROWS}
          disabled={disabled}
          mark={(i) => <Typography color="text.secondary" sx={{ width: 24, textAlign: "right" }}>{i + 1}.</Typography>}
        />
      </Box>
      <Box sx={{ flex: 1 }}>
        <Typography variant="subtitle2" sx={{ mb: 0.5 }}>
          Columnas (escala de respuesta)
        </Typography>
        <ListEditor
          items={cols}
          label="Columna"
          getText={(c) => c.optionText}
          setText={(i, optionText) => update({ options: cols.map((c, j) => (j === i ? { optionText } : c)) })}
          onRemove={(i) => update({ options: cols.filter((_, j) => j !== i) })}
          onAdd={() => update({ options: [...cols, { optionText: `Columna ${cols.length + 1}` }] })}
          addLabel="Agregar columna"
          max={MAX_OPTIONS}
          disabled={disabled}
          mark={() => <RadioButtonUncheckedIcon color="action" fontSize="small" />}
        />
      </Box>
    </Stack>
  );
}
