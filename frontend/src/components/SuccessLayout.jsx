import { useEffect, useRef } from "react";
import { Box, Container, Stack, Typography } from "@mui/material";
import Footer from "./Footer.jsx";

// Animación Lottie. Se usa la versión "light" (sin eval) y se carga solo
// cuando se muestra, para no inflar el paquete principal.
function Animation() {
  const container = useRef(null);

  useEffect(() => {
    let anim;
    let cancelled = false;
    Promise.all([import("lottie-web/build/player/lottie_light"), import("../assets/form.json")]).then(
      ([{ default: lottie }, { default: animationData }]) => {
        if (cancelled || !container.current) return;
        anim = lottie.loadAnimation({ container: container.current, renderer: "svg", loop: true, autoplay: true, animationData });
      },
    );
    return () => {
      cancelled = true;
      anim?.destroy();
    };
  }, []);

  return <Box ref={container} aria-hidden sx={{ width: "100%", maxWidth: 420 }} />;
}

/** Página de confirmación con animación (formulario guardado / respuesta enviada). */
export default function SuccessLayout({ title, subtitle, children }) {
  return (
    <>
      <Container sx={{ flex: 1, py: { xs: 4, md: 8 } }}>
        <Stack direction={{ xs: "column", md: "row" }} spacing={4} sx={{ alignItems: "center" }}>
          <Box sx={{ flex: 5 }}>
            <Typography variant="h3" component="h1" sx={{ fontWeight: 700, fontSize: { xs: "1.8rem", md: "2.6rem" }, mb: 2 }}>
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
            <Animation />
          </Box>
        </Stack>
      </Container>
      <Footer />
    </>
  );
}
