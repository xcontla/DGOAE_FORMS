import { useState } from "react";
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Link, Typography } from "@mui/material";
import { PRIVACY_LINKS, PRIVACY_NOTICE_TEXT, PRIVACY_NOTICE_TITLE } from "../lib/content.js";

export default function PrivacyNotice({ buttonSx }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="outlined" onClick={() => setOpen(true)} sx={buttonSx}>
        Aviso de Privacidad
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="md" scroll="paper">
        <DialogTitle>{PRIVACY_NOTICE_TITLE}</DialogTitle>
        <DialogContent dividers>
          <Typography sx={{ mb: 2 }}>{PRIVACY_NOTICE_TEXT}</Typography>
          <Typography>
            Plataforma Nacional de Transparencia:{" "}
            <Link href={PRIVACY_LINKS.transparency} target="_blank" rel="noopener">
              plataformadetransparencia.org.mx
            </Link>
          </Typography>
          <Typography>
            El aviso de privacidad integral se puede consultar en{" "}
            <Link href={PRIVACY_LINKS.fullNotice} target="_blank" rel="noopener">
              www.dgoae.unam.mx
            </Link>
            .
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cerrar</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
