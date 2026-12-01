import { Link as RouterLink } from "react-router";
import { AppBar, Avatar, Box, Button, IconButton, Stack, Toolbar, Tooltip, Typography } from "@mui/material";
import LogoutIcon from "@mui/icons-material/Logout";
import ManageAccountsIcon from "@mui/icons-material/ManageAccountsOutlined";
import { useSession } from "../auth/SessionProvider.jsx";
import { images } from "../lib/assets.js";

/** Encabezado de las páginas privadas. `children` va al centro (búsqueda, acciones). */
export default function AppHeader({ children, actions }) {
  const { user, logout } = useSession();

  return (
    <AppBar position="sticky" color="inherit" elevation={0} sx={{ borderBottom: 1, borderColor: "divider" }}>
      <Toolbar sx={{ gap: 2, flexWrap: "wrap", py: 1 }}>
        <Stack
          direction="row"
          spacing={1.5}
          component={RouterLink}
          to="/"
          sx={{ alignItems: "center", color: "inherit", textDecoration: "none" }}
          aria-label="DGOAE Formularios: ir al inicio"
        >
          <Box component="img" src={images.logoDGOAE} alt="DGOAE" sx={{ width: 90 }} />
          <Typography sx={{ fontSize: 22, color: "text.secondary", display: { xs: "none", sm: "block" } }}>
            FORMULARIOS
          </Typography>
        </Stack>

        <Box sx={{ flex: 1, minWidth: 200, display: "flex", justifyContent: "center" }}>{children}</Box>

        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
          {actions}
          {user?.admin && (
            <Tooltip title="Usuarios y acceso">
              <IconButton component={RouterLink} to="/admin/usuarios" aria-label="Usuarios y acceso">
                <ManageAccountsIcon />
              </IconButton>
            </Tooltip>
          )}
          <Button variant="contained" color="error" startIcon={<LogoutIcon />} onClick={logout}>
            Cerrar Sesión
          </Button>
          <Tooltip title={user?.email ?? ""}>
            <Avatar src={user?.picture} alt={user?.name ?? user?.email} sx={{ width: 34, height: 34 }} />
          </Tooltip>
        </Stack>
      </Toolbar>
    </AppBar>
  );
}
