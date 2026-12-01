import { useState } from "react";
import { Button, Stack, TextField } from "@mui/material";
import PersonAddIcon from "@mui/icons-material/PersonAddAlt1";

/** Agrega un correo externo a la lista de permitidos. */
export default function AllowForm({ onAllow }) {
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const ok = await onAllow(email.trim(), note.trim());
    setSaving(false);
    if (ok) {
      setEmail("");
      setNote("");
    }
  };

  return (
    <Stack component="form" onSubmit={submit} direction={{ xs: "column", sm: "row" }} spacing={1.5}>
      <TextField
        label="Correo"
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        size="small"
        sx={{ flex: 2 }}
      />
      <TextField
        label="Nota (opcional)"
        helperText="Por ejemplo: quién es o por qué tiene acceso"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        size="small"
        slotProps={{ htmlInput: { maxLength: 300 } }}
        sx={{ flex: 3 }}
      />
      <Button
        type="submit"
        variant="contained"
        startIcon={<PersonAddIcon />}
        disabled={saving}
        sx={{ alignSelf: { sm: "flex-start" }, whiteSpace: "nowrap" }}
      >
        Dar acceso
      </Button>
    </Stack>
  );
}
