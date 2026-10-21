import { Link as RouterLink } from "react-router";
import { Box, Button } from "@mui/material";
import { Message } from "../components/Status.jsx";
import Footer from "../components/Footer.jsx";

export default function NotFound() {
  return (
    <>
      <Box sx={{ flex: 1, px: 2 }}>
        <Message title="Página no encontrada">La dirección no existe o ya no está disponible.</Message>
        <Box sx={{ textAlign: "center" }}>
          <Button component={RouterLink} to="/" variant="contained">
            Regresar al Inicio
          </Button>
        </Box>
      </Box>
      <Footer />
    </>
  );
}
