import { Link as RouterLink } from "react-router";
import { Box, Button, Container, Stack } from "@mui/material";
import { images } from "../lib/assets.js";

const links = [
  ["Inicio", "/"],
  ["Créditos", "/credits"],
  ["Contacto", "/contact"],
];

export default function PublicNav() {
  return (
    <Box component="nav" sx={{ bgcolor: "#111827" }}>
      <Container sx={{ py: 1.5, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Box component="img" src={images.logoUNAM} alt="UNAM" sx={{ width: 64 }} />
        <Stack direction="row" spacing={1}>
          {links.map(([label, to]) => (
            <Button key={to} component={RouterLink} to={to} sx={{ color: "grey.300", "&:hover": { color: "common.white" } }}>
              {label}
            </Button>
          ))}
        </Stack>
      </Container>
    </Box>
  );
}
