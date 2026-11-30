import { useRef, useState } from "react";
import { Box, CircularProgress, IconButton, Stack, TextField, Tooltip } from "@mui/material";
import AddPhotoAlternateIcon from "@mui/icons-material/AddPhotoAlternateOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import { formsApi, imageUrl } from "../api/client.js";
import { useFeedback } from "../components/Feedback.jsx";

const ACCEPT = "image/png,image/jpeg,image/gif,image/webp";
const MAX_BYTES = 2 * 1024 * 1024;

/** Botón que sube una imagen y entrega { id, alt: "" }. */
export function ImageButton({ formId, onUploaded, disabled, label = "Agregar imagen", size = "medium" }) {
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const { notify } = useFeedback();

  const pick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!ACCEPT.split(",").includes(file.type)) return notify("Usa una imagen PNG, JPG, GIF o WebP.", "error");
    if (file.size > MAX_BYTES) return notify("La imagen pesa más de 2 MB. Redúcela e inténtalo de nuevo.", "error");
    setBusy(true);
    try {
      const { id } = await formsApi.uploadImage(formId, file);
      onUploaded({ id, alt: "" });
    } catch (err) {
      notify(err.message, "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Tooltip title={label}>
        <span>
          <IconButton size={size} onClick={() => input.current?.click()} disabled={disabled || busy} aria-label={label}>
            {busy ? <CircularProgress size={20} /> : <AddPhotoAlternateIcon fontSize={size === "small" ? "small" : "medium"} />}
          </IconButton>
        </span>
      </Tooltip>
      <input ref={input} type="file" accept={ACCEPT} hidden onChange={pick} />
    </>
  );
}

/** Imagen ya subida: vista previa, texto alternativo (obligatorio) y botón para quitarla. */
export function ImageEditor({ image, onChange, disabled, maxHeight = 240 }) {
  if (!image?.id) return null;
  const missingAlt = !image.alt?.trim();
  return (
    <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ my: 1, alignItems: { sm: "flex-start" } }}>
      <Box
        component="img"
        src={imageUrl(image.id)}
        alt={image.alt ?? ""}
        sx={{ maxWidth: { xs: "100%", sm: 280 }, maxHeight, borderRadius: 1, border: 1, borderColor: "divider" }}
      />
      <Stack spacing={1} sx={{ flex: 1 }}>
        <TextField
          size="small"
          label="Texto alternativo"
          value={image.alt ?? ""}
          onChange={(e) => onChange({ ...image, alt: e.target.value })}
          disabled={disabled}
          required
          error={missingAlt}
          helperText={
            missingAlt
              ? "Obligatorio: describe la imagen para quienes usan lector de pantalla."
              : "Lo leen los lectores de pantalla en lugar de la imagen."
          }
          slotProps={{ htmlInput: { maxLength: 500 } }}
          fullWidth
        />
        <Box>
          <Tooltip title="Quitar imagen">
            <span>
              <IconButton onClick={() => onChange(undefined)} disabled={disabled} aria-label="Quitar imagen" size="small">
                <DeleteOutlineIcon fontSize="small" />
              </IconButton>
            </span>
          </Tooltip>
        </Box>
      </Stack>
    </Stack>
  );
}
