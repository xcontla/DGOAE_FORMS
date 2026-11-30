import { Container, Divider, Typography } from "@mui/material";
import PublicNav from "../components/PublicNav.jsx";
import Footer from "../components/Footer.jsx";
import { usePageTitle } from "../hooks/usePageTitle.js";
import { MAIN_ID } from "../lib/a11y.js";

// [área, cargo, nombres]
const CREDITS = [
  ["Rector", null, ["Dr. Enrique Graue Wiechers"]],
  ["Secretaria de Atención a la Comunidad", null, ["Dr. Leonardo Lomelí Vanegas"]],
  ["Dirección de Orientación y Atención Educativa", "Director General", ["Dr. Germán Alvarez Díaz de León"]],
  ["Centro de Orientación Educativa", "Coordinadora", ["Dra. Wendy Abigail Bautista Montoya"]],
  ["Dirección de Apoyo Técnico", "Director", ["Lic. José Antonio Sánchez Yllanez"]],
  ["Departamento de Diseño y Publicaciones", null, ["Lic. Jaime Monroy Galindo", "Mtra. Verónica Balderas Rivas"]],
  ["Desarrollador Jefe", null, ["M. en C. Pedro Xavier Contla Romero"]],
  ["Desarrollador Servicio Social", null, ["Ángel Avelay"]],
];

export default function Credits() {
  usePageTitle("Créditos");
  return (
    <>
      <PublicNav />
      <Container
        component="main"
        id={MAIN_ID}
        tabIndex={-1}
        maxWidth="md"
        sx={{ flex: 1, py: 6, textAlign: "center", outline: "none" }}
      >
        <Typography variant="h4" component="h1" color="primary" sx={{ mb: 4, fontWeight: 600 }}>
          Universidad Nacional Autónoma de México
        </Typography>
        {CREDITS.map(([area, role, names], i) => (
          <div key={area}>
            {i > 0 && <Divider sx={{ my: 3 }} />}
            <Typography variant="h6" component="h2" sx={{ color: "#1e3a8a" }}>
              {area}
            </Typography>
            {role && <Typography color="text.secondary">{role}</Typography>}
            {names.map((n) => (
              <Typography key={n} variant="h6" component="p" sx={{ fontWeight: 400 }}>
                {n}
              </Typography>
            ))}
          </div>
        ))}
      </Container>
      <Footer />
    </>
  );
}
