import { useState } from "react";
import { useSearchParams } from "react-router";
import { Alert, Box, Button, Stack, TextField, Typography } from "@mui/material";
import LoginIcon from "@mui/icons-material/Login";
import { TEST_USERS, devLoginUrl } from "./devLogin.js";

/** Reemplaza el botón de Auth0 en el entorno local: entra con un usuario de prueba. */
export default function DevLogin() {
  const [email, setEmail] = useState("");
  const denied = useSearchParams()[0].get("acceso") === "denegado";
  const enter = (e) => {
    e.preventDefault();
    if (email.trim()) window.location.assign(devLoginUrl(email));
  };

  return (
    <Stack spacing={2} sx={{ width: "100%", maxWidth: 420 }}>
      <Typography sx={{ fontWeight: 600, textAlign: "center" }}>Entorno de prueba: elige un usuario</Typography>
      {denied && (
        <Alert severity="error">
          Ese correo no tiene acceso. Entra como administrador (demo@unam.mx) y agrégalo en «Usuarios y acceso».
        </Alert>
      )}
      <Stack spacing={1}>
        {TEST_USERS.map((u) => (
          <Button
            key={u.email}
            href={devLoginUrl(u.email)}
            variant="contained"
            startIcon={<LoginIcon />}
            sx={{ justifyContent: "flex-start", textTransform: "none" }}
          >
            <Box component="span" sx={{ textAlign: "left" }}>
              {u.email}
              <Box component="span" sx={{ display: "block", fontSize: 12, opacity: 0.85 }}>
                {u.description}
              </Box>
            </Box>
          </Button>
        ))}
      </Stack>
      <Stack component="form" direction="row" spacing={1} onSubmit={enter}>
        <TextField
          label="Otro correo"
          type="email"
          size="small"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          fullWidth
          sx={{ bgcolor: "common.white" }}
        />
        <Button type="submit" variant="outlined" sx={{ bgcolor: "common.white" }}>
          Entrar
        </Button>
      </Stack>
    </Stack>
  );
}
