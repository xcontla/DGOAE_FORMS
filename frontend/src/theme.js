import { createTheme } from "@mui/material/styles";
import { esES } from "@mui/material/locale";

// Colores de la versión anterior: azul de las tarjetas (#0c0297) y morado de
// los realces (#6e2594), fondo gris claro y pie de página oscuro.
const theme = createTheme(
  {
    palette: {
      primary: { main: "#0c0297" },
      secondary: { main: "#6e2594" },
      error: { main: "#b71c1c" },
      background: { default: "#f4f4f9" },
      text: { primary: "#202124", secondary: "#5f6368" },
    },
    shape: { borderRadius: 8 },
    typography: {
      fontFamily: '"Poppins", "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
      button: { textTransform: "none", fontWeight: 600 },
    },
    components: {
      MuiPaper: { defaultProps: { elevation: 0 } },
    },
  },
  esES,
);

export default theme;
