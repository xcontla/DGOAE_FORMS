import { useState } from "react";
import { useNavigate } from "react-router";
import { Alert, Box, Button, Container, Paper, Stack, TextField, Typography } from "@mui/material";
import LoginIcon from "@mui/icons-material/Login";
import SearchIcon from "@mui/icons-material/Search";
import { useSession } from "../auth/SessionProvider.jsx";
import DevLogin from "../auth/DevLogin.jsx";
import { DEV_LOGIN } from "../auth/devLogin.js";
import PrivacyNotice from "../components/PrivacyNotice.jsx";
import Footer from "../components/Footer.jsx";
import { usePageTitle } from "../hooks/usePageTitle.js";
import { MAIN_ID } from "../lib/a11y.js";
import { images } from "../lib/assets.js";

const shadow = "0 0 2px #283135, 0 0 5px #283135";
const boxSx = {
  flex: 1,
  p: 4,
  bgcolor: "rgba(245,245,245,0.6)",
  border: "1px solid #ccc",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  gap: 2,
};

/** Acepta el identificador o el enlace completo para responder. */
function extractFormId(input) {
  return input.trim().split("/").filter(Boolean).pop() ?? "";
}

export default function Login() {
  const { login, error } = useSession();
  const navigate = useNavigate();
  const [formId, setFormId] = useState("");

  const search = (e) => {
    e.preventDefault();
    const id = extractFormId(formId);
    if (id) navigate(`/responseform/${id}`);
  };

  usePageTitle("Iniciar sesión");

  return (
    <>
      <Box
        component="main"
        id={MAIN_ID}
        tabIndex={-1}
        sx={{
          flex: 1,
          outline: "none",
          backgroundImage: `url(${images.loginBackground})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          pb: 6,
        }}
      >
        <Container maxWidth="xl">
          <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", py: 3 }}>
            <Stack direction="row" spacing={2} sx={{ alignItems: "center" }}>
              <Box component="img" src={images.logoUNAM} alt="Logo UNAM" sx={{ height: { xs: 56, md: 90 } }} />
              <Box component="img" src={images.logoDGOAEWhite} alt="Logo DGOAE" sx={{ height: { xs: 48, md: 80 } }} />
            </Stack>
            <PrivacyNotice buttonSx={{ color: "common.white", borderColor: "common.white" }} />
          </Stack>

          <Stack
            direction={{ xs: "column", md: "row" }}
            spacing={4}
            sx={{ color: "common.white", textShadow: shadow, my: { xs: 3, md: 6 }, justifyContent: "space-between" }}
          >
            <Box sx={{ maxWidth: 700 }}>
              <Typography variant="h2" component="p" sx={{ fontWeight: 700, textTransform: "uppercase", fontSize: { xs: "2rem", md: "3.5rem" } }}>
                Bienvenid@s
              </Typography>
              <Typography sx={{ fontSize: "1.1rem" }}>
                Una manera sencilla de hacer y resolver cuestionarios en la Dirección General de Orientación y Atención
                Educativa
              </Typography>
            </Box>
            <Typography
              variant="h1"
              sx={{ fontWeight: 800, textTransform: "uppercase", lineHeight: 1, fontSize: { xs: "2.6rem", md: "5rem" } }}
            >
              DGOAE Formularios
            </Typography>
          </Stack>

          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}

          <Stack direction={{ xs: "column", md: "row" }} spacing={3}>
            <Paper sx={boxSx}>
              {DEV_LOGIN ? (
                <DevLogin />
              ) : (
                <>
                  <Typography sx={{ fontWeight: 600 }}>¿Creas formularios? Entra con tu cuenta</Typography>
                  <Button variant="contained" size="large" startIcon={<LoginIcon />} onClick={login}>
                    Iniciar Sesión
                  </Button>
                </>
              )}
            </Paper>
            <Paper component="form" onSubmit={search} sx={boxSx}>
              <TextField
                label="Ingresa el Identificador de Formulario"
                value={formId}
                onChange={(e) => setFormId(e.target.value)}
                fullWidth
                sx={{ bgcolor: "common.white" }}
              />
              <Button type="submit" variant="contained" color="secondary" size="large" startIcon={<SearchIcon />}>
                Buscar Formulario
              </Button>
            </Paper>
          </Stack>
        </Container>
      </Box>
      <Footer />
    </>
  );
}
