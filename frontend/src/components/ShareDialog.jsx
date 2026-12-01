import { useRef } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack } from "@mui/material";
import DownloadIcon from "@mui/icons-material/Download";
import CopyField from "./CopyField.jsx";

export const shareUrlFor = (publicId) =>
  `${window.location.origin}${import.meta.env.BASE_URL}responseform/${publicId}`;

/** Enlace para responder + código QR descargable. */
export default function ShareDialog({ form, onClose }) {
  const canvasRef = useRef(null);
  const url = form ? shareUrlFor(form.publicId) : "";

  const downloadQr = () => {
    const a = document.createElement("a");
    a.href = canvasRef.current.toDataURL("image/png");
    a.download = `QR - ${form.name}.png`;
    a.click();
  };

  return (
    <Dialog open={Boolean(form)} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Compartir «{form?.name}»</DialogTitle>
      <DialogContent>
        <Stack spacing={3} sx={{ alignItems: "center", pt: 1 }}>
          <CopyField value={url} />
          {form && <QRCodeCanvas ref={canvasRef} value={url} size={240} marginSize={2} />}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button startIcon={<DownloadIcon />} onClick={downloadQr}>
          Descargar QR
        </Button>
        <Button variant="contained" onClick={onClose}>
          Cerrar
        </Button>
      </DialogActions>
    </Dialog>
  );
}
