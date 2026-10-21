import { useState } from "react";
import { Button, Stack, TextField } from "@mui/material";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";

export default function CopyField({ value }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <Stack direction={{ xs: "column", sm: "row" }} spacing={1} sx={{ width: "100%" }}>
      <TextField
        value={value}
        size="small"
        fullWidth
        label="Enlace para responder"
        slotProps={{ htmlInput: { readOnly: true, onFocus: (e) => e.target.select() } }}
      />
      <Button variant="contained" startIcon={<ContentCopyIcon />} onClick={copy} sx={{ minWidth: 120 }}>
        {copied ? "¡Copiado!" : "Copiar"}
      </Button>
    </Stack>
  );
}
