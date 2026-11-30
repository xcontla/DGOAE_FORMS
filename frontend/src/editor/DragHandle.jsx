import { forwardRef } from "react";
import { Box, IconButton } from "@mui/material";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";

/**
 * Asa para reordenar con el ratón o con el teclado (Espacio para tomar,
 * flechas para mover, Espacio para soltar). Recibe las props de dnd-kit.
 */
const DragHandle = forwardRef(function DragHandle({ label, disabled, ...dragProps }, ref) {
  return (
    <Box sx={{ display: "flex", justifyContent: "center" }}>
      <IconButton
        ref={ref}
        {...dragProps}
        size="small"
        aria-label={label}
        disabled={disabled}
        sx={{ cursor: disabled ? "default" : "grab", transform: "rotate(90deg)", color: "text.secondary" }}
        onClick={(e) => e.stopPropagation()}
      >
        <DragIndicatorIcon fontSize="small" />
      </IconButton>
    </Box>
  );
});

export default DragHandle;
