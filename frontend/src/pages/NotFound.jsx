import { Link as RouterLink } from "react-router";
import { Box, Button } from "@mui/material";
import { Message } from "../components/Status.jsx";
import Footer from "../components/Footer.jsx";
import { Main } from "../components/Page.jsx";
import { usePageTitle } from "../hooks/usePageTitle.js";

export default function NotFound() {
  usePageTitle("Página no encontrada");
  return (
    <>
      <Main sx={{ px: 2 }}>
        <Message title="Página no encontrada">La dirección no existe o ya no está disponible.</Message>
        <Box sx={{ textAlign: "center" }}>
          <Button component={RouterLink} to="/" variant="contained">
            Regresar al Inicio
          </Button>
        </Box>
      </Main>
      <Footer />
    </>
  );
}
