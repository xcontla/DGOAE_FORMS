import { Box, CircularProgress, Paper, Typography } from "@mui/material";

export function Loading({ label = "Cargando…" }) {
  return (
    <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2, py: 10 }} role="status">
      <CircularProgress />
      <Typography color="text.secondary">{label}</Typography>
    </Box>
  );
}

export function Message({ title, children }) {
  return (
    <Paper sx={{ p: 4, textAlign: "center", maxWidth: 640, mx: "auto", my: 6 }}>
      <Typography variant="h5" component="h1" sx={{ mb: 1 }}>
        {title}
      </Typography>
      {children && <Typography color="text.secondary">{children}</Typography>}
    </Paper>
  );
}
