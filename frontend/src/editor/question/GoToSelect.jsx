import { MenuItem, Select, Typography } from "@mui/material";
import { NEXT, SUBMIT } from "../../lib/formLogic.js";

/** Selector de destino: siguiente sección, una sección posterior o enviar. */
export default function GoToSelect({ value, sections, onChange, disabled, label }) {
  const known = !value || value === NEXT || value === SUBMIT || sections.some((s) => s.id === value);
  // Sin secciones posteriores, "siguiente" ya significa terminar.
  const isLast = sections.length === 0;
  if (isLast) {
    return (
      <Typography variant="body2" sx={{ fontWeight: 500 }}>
        Enviar formulario (es la última sección)
      </Typography>
    );
  }
  const nextLabel = "Continuar a la siguiente sección";
  return (
    <Select
      size="small"
      value={known ? value || NEXT : NEXT}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      inputProps={{ "aria-label": label }}
      sx={{ minWidth: 220, maxWidth: 320 }}
    >
      <MenuItem value={NEXT}>{nextLabel}</MenuItem>
      {sections.map((s) => (
        <MenuItem key={s.id} value={s.id}>
          Ir a {s.label}
        </MenuItem>
      ))}
      <MenuItem value={SUBMIT}>Enviar formulario</MenuItem>
    </Select>
  );
}
