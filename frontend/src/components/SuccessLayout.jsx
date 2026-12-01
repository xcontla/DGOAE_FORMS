import { Box, Container, Stack, Typography } from "@mui/material";
import TaskAltIcon from "@mui/icons-material/TaskAlt";
import Footer from "./Footer.jsx";
import { Main } from "./Page.jsx";
import { usePageTitle } from "../hooks/usePageTitle.js";

/**
 * Ícono de confirmación. Aparece con una animación breve (una sola vez) que
 * se omite si el sistema pide reducir el movimiento.
 */
function SuccessIcon() {
  return (
    <Box
      aria-hidden
      sx={{
        color: "success.main",
        display: "flex",
        "@keyframes aparecer": {
          from: { opacity: 0, transform: "scale(0.6)" },
          to: { opacity: 1, transform: "scale(1)" },
        },
        animation: "aparecer 500ms ease-out",
        "@media (prefers-reduced-motion: reduce)": { animation: "none" },
      }}
    >
      <TaskAltIcon sx={{ fontSize: { xs: 120, md: 200 } }} />
    </Box>
  );
}

/** Página de confirmación (formulario guardado / respuesta enviada). */
export default function SuccessLayout({ title, subtitle, children }) {
  usePageTitle(title);
  return (
    <>
      <Main>
        <Container sx={{ flex: 1, py: { xs: 4, md: 8 } }}>
          <Stack direction={{ xs: "column", md: "row" }} spacing={4} sx={{ alignItems: "center" }}>
            <Box sx={{ flex: 5 }}>
              <Typography
                variant="h3"
                component="h1"
                sx={{ fontWeight: 700, fontSize: { xs: "1.8rem", md: "2.6rem" }, mb: 2 }}
              >
                {title}
              </Typography>
              {subtitle && (
                <Typography color="text.secondary" sx={{ fontSize: "1.3rem", mb: 3 }}>
                  {subtitle}
                </Typography>
              )}
              {children}
            </Box>
            <Box sx={{ flex: 3, display: "flex", justifyContent: "center" }}>
              <SuccessIcon />
            </Box>
          </Stack>
        </Container>
      </Main>
      <Footer />
    </>
  );
}
