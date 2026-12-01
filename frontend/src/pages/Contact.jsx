import { Container, Link, Paper, Stack, Typography } from "@mui/material";
import PublicNav from "../components/PublicNav.jsx";
import Footer from "../components/Footer.jsx";
import { usePageTitle } from "../hooks/usePageTitle.js";
import { MAIN_ID } from "../lib/a11y.js";

const CONTACTS = [
  {
    area: "Coordinación de Orientación Educativa",
    name: "Dra. Wendy Abigaíl Bautista Montoya",
    role: "Coordinadora del Centro de Orientación Educativa",
    email: "dgoae.coe@unam.mx",
  },
  {
    area: "Dirección de Apoyo Técnico",
    name: "M. C. Pedro Xavier Contla Romero",
    role: "Técnico Académico Titular 'A'",
    email: "innovaoe@unam.mx",
  },
];

export default function Contact() {
  usePageTitle("Contacto");
  return (
    <>
      <PublicNav />
      <Container component="main" id={MAIN_ID} tabIndex={-1} sx={{ flex: 1, py: 6, outline: "none" }}>
        <Typography variant="h4" component="h1" align="center" sx={{ color: "#1e40af", mb: 4 }}>
          Contacto
        </Typography>
        <Stack direction={{ xs: "column", md: "row" }} spacing={3}>
          {CONTACTS.map((c) => (
            <Paper key={c.email} elevation={4} sx={{ p: 3, flex: 1 }}>
              <Typography variant="h5" component="h2" sx={{ color: "#1e40af", mb: 1 }}>
                {c.area}
              </Typography>
              <Typography sx={{ fontWeight: 600 }}>{c.name}</Typography>
              <Typography color="text.secondary">{c.role}</Typography>
              <Link href={`mailto:${c.email}`}>{c.email}</Link>
            </Paper>
          ))}
        </Stack>
      </Container>
      <Footer />
    </>
  );
}
