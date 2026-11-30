import {
  Box,
  FormControl,
  FormControlLabel,
  FormLabel,
  Radio,
  RadioGroup,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  useMediaQuery,
} from "@mui/material";
import { visuallyHidden } from "../../lib/a11y.js";

/** Filas en pantallas angostas: cada fila es un grupo de opciones. */
function StackedGrid({ rows, cols, current, set }) {
  return (
    <Stack spacing={2}>
      {rows.map((r, ri) => (
        <FormControl key={ri} component="fieldset">
          <FormLabel component="legend" sx={{ fontWeight: 600, color: "text.primary" }}>
            {r.text}
          </FormLabel>
          <RadioGroup value={current[r.text] ?? ""} onChange={(e) => set(r.text, e.target.value)}>
            {cols.map((c, ci) => (
              <FormControlLabel key={ci} value={c.optionText} label={c.optionText} control={<Radio />} />
            ))}
          </RadioGroup>
        </FormControl>
      ))}
    </Stack>
  );
}

/** Cuadrícula de opción múltiple: una respuesta por fila. */
export default function GridField({ question, value, onChange, labelId }) {
  const stacked = useMediaQuery("(max-width:599.95px)");
  const rows = question.rows ?? [];
  const cols = question.options ?? [];
  const current = value && typeof value === "object" ? value : {};
  const set = (row, col) => onChange({ ...current, [row]: col });

  if (stacked) return <StackedGrid rows={rows} cols={cols} current={current} set={set} />;

  return (
    <Box sx={{ overflowX: "auto" }}>
      <Table size="small" aria-labelledby={labelId}>
        <TableHead>
          <TableRow>
            <TableCell>
              <Box component="span" sx={visuallyHidden}>
                Afirmación
              </Box>
            </TableCell>
            {cols.map((c, ci) => (
              <TableCell key={ci} align="center" scope="col" component="th" sx={{ fontWeight: 600 }}>
                {c.optionText}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((r, ri) => (
            <TableRow key={ri} hover>
              <TableCell component="th" scope="row" sx={{ fontWeight: 500 }}>
                {r.text}
              </TableCell>
              {cols.map((c, ci) => (
                <TableCell key={ci} align="center" padding="none">
                  <Radio
                    name={`${question.id}-fila-${ri}`}
                    checked={current[r.text] === c.optionText}
                    onChange={() => set(r.text, c.optionText)}
                    slotProps={{ input: { "aria-label": `${r.text}: ${c.optionText}` } }}
                  />
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Box>
  );
}
