import { Box, Container, Divider, Link, Stack, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router";
import { images } from "../lib/assets.js";
import { PRIVACY_LINKS } from "../lib/content.js";

const linkSx = { color: "grey.400", "&:hover": { color: "common.white" } };

export default function Footer() {
  return (
    <Box component="footer" sx={{ bgcolor: "#111827", color: "common.white", mt: "auto" }}>
      <Container sx={{ py: 5 }}>
        <Stack direction={{ xs: "column", md: "row" }} spacing={5} sx={{ alignItems: { md: "center" } }}>
          <Box component="img" src={images.logoUNAM} alt="UNAM" sx={{ width: 160 }} />
          <Box sx={{ flex: 1 }}>
            <Typography variant="h6" component="h2" sx={{ fontWeight: 700, mb: 1 }}>
              Recursos
            </Typography>
            <Stack spacing={0.5}>
              <Link href={PRIVACY_LINKS.fullNotice} target="_blank" rel="noopener" underline="hover" sx={linkSx}>
                Aviso de Privacidad
              </Link>
              <Link component={RouterLink} to="/contact" underline="hover" sx={linkSx}>
                Contacto
              </Link>
              <Link component={RouterLink} to="/credits" underline="hover" sx={linkSx}>
                Créditos
              </Link>
            </Stack>
          </Box>
          <Box component="img" src={images.logoDGOAEWhite} alt="DGOAE" sx={{ width: 160 }} />
        </Stack>
        <Divider sx={{ borderColor: "grey.700", my: 3 }} />
        <Typography variant="caption">
          Hecho en México, todos los derechos reservados © {new Date().getFullYear()}.
        </Typography>
      </Container>
    </Box>
  );
}
