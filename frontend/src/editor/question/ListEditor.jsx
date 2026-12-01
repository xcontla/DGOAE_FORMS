import {
  Box,
  Button,
  IconButton,
  InputBase,
  Stack,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

/** Lista editable de textos (opciones, filas o columnas). */
export default function ListEditor({ items, getText, setText, onRemove, onAdd, addLabel, max, disabled, label, mark }) {
  return (
    <Box>
      {items.map((item, i) => (
        <Stack key={i} direction="row" spacing={1} sx={{ alignItems: "center", py: 0.25 }}>
          {mark?.(i)}
          <InputBase
            value={getText(item)}
            onChange={(e) => setText(i, e.target.value)}
            disabled={disabled}
            sx={{ flex: 1, borderBottom: 1, borderColor: "divider" }}
            inputProps={{ "aria-label": `${label} ${i + 1}`, maxLength: 500 }}
          />
          <IconButton size="small" aria-label={`Borrar ${label.toLowerCase()} ${i + 1}`} disabled={disabled || items.length <= 1} onClick={() => onRemove(i)}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </Stack>
      ))}
      {items.length < max && (
        <Button size="small" disabled={disabled} onClick={onAdd} sx={{ mt: 0.5 }}>
          {addLabel}
        </Button>
      )}
    </Box>
  );
}
