import { forwardRef } from "react";
import { Box } from "@mui/material";
import { MAIN_ID } from "../lib/a11y.js";

/**
 * Contenido principal de la página (<main>). El enlace "Saltar al contenido"
 * lleva aquí, por eso puede recibir el foco.
 */
export const Main = forwardRef(function Main({ children, sx, ...props }, ref) {
  return (
    <Box
      component="main"
      id={MAIN_ID}
      ref={ref}
      tabIndex={-1}
      sx={{ flex: 1, display: "flex", flexDirection: "column", outline: "none", ...sx }}
      {...props}
    >
      {children}
    </Box>
  );
});

/** Primer elemento enfocable: aparece al tabular y salta el encabezado. */
export function SkipLink() {
  return (
    <Box
      component="a"
      href={`#${MAIN_ID}`}
      onClick={(e) => {
        e.preventDefault();
        document.getElementById(MAIN_ID)?.focus();
      }}
      sx={{
        position: "absolute",
        left: 8,
        top: -48,
        zIndex: 2000,
        px: 2,
        py: 1,
        bgcolor: "primary.main",
        color: "common.white",
        borderRadius: 1,
        fontWeight: 600,
        "&:focus": { top: 8 },
      }}
    >
      Saltar al contenido
    </Box>
  );
}
