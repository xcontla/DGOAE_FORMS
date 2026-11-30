import { FormControlLabel, InputBase, Paper, Switch } from "@mui/material";

/** Título, descripción y cifrado del formulario. */
export default function FormDetailsCard({ draft, setDraft, disabled }) {
  const set = (patch) => setDraft((d) => ({ ...d, ...patch }));
  return (
    <Paper sx={{ p: 3, borderTop: 8, borderColor: "primary.main", mb: 2 }}>
      <InputBase
        value={draft.name}
        onChange={(e) => set({ name: e.target.value })}
        placeholder="Documento Sin Título"
        fullWidth
        disabled={disabled}
        sx={{ fontSize: 30, fontWeight: 500 }}
        inputProps={{ "aria-label": "Título del formulario", maxLength: 300 }}
      />
      <InputBase
        value={draft.description}
        onChange={(e) => set({ description: e.target.value })}
        placeholder="Descripción del formulario"
        fullWidth
        multiline
        disabled={disabled}
        sx={{ fontSize: 14, mt: 1 }}
        inputProps={{ "aria-label": "Descripción del formulario", maxLength: 5000 }}
      />
      <FormControlLabel
        sx={{ mt: 1, ml: 0 }}
        labelPlacement="start"
        label="El formulario contiene datos sensibles (cifrar respuestas)"
        disabled={disabled}
        control={<Switch checked={draft.isEncrypted} onChange={(e) => set({ isEncrypted: e.target.checked })} />}
      />
    </Paper>
  );
}
