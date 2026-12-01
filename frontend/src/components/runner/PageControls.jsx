import { Alert, Box, Button, LinearProgress, Paper, Stack, Typography } from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import SendIcon from "@mui/icons-material/Send";

/** "Página 2 de 5" con barra de avance. */
export function PageProgress({ current, total }) {
  return (
    <Box>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
        Página {current + 1} de {total}
      </Typography>
      <LinearProgress
        variant="determinate"
        value={((current + 1) / total) * 100}
        aria-label={`Avance: página ${current + 1} de ${total}`}
        sx={{ height: 8, borderRadius: 4 }}
      />
    </Box>
  );
}

/** Aviso de que el asterisco marca las obligatorias. */
export function RequiredNote() {
  return (
    <Typography variant="body2" color="text.secondary">
      Las preguntas marcadas con{" "}
      <Typography component="span" color="error" aria-hidden>
        *
      </Typography>{" "}
      son obligatorias.
    </Typography>
  );
}

/** Botones Anterior / Siguiente / Enviar, y lo que va antes de enviar (p. ej. reCAPTCHA). */
export function PageButtons({ canGoBack, isLast, onBack, sending, submitDisabled, submitLabel, submitError, extra }) {
  return (
    <Paper sx={{ p: { xs: 2, sm: 3 }, display: "flex", flexDirection: "column", gap: 2 }}>
      {isLast && extra}
      {isLast && submitError && <Alert severity="error">{submitError}</Alert>}
      <Stack direction="row" sx={{ justifyContent: "space-between", gap: 2, flexWrap: "wrap" }}>
        {canGoBack ? (
          <Button variant="outlined" size="large" startIcon={<ArrowBackIcon />} onClick={onBack}>
            Anterior
          </Button>
        ) : (
          <span />
        )}
        {isLast ? (
          <Button type="submit" variant="contained" size="large" endIcon={<SendIcon />} disabled={sending || submitDisabled}>
            {sending ? "Enviando…" : submitLabel}
          </Button>
        ) : (
          <Button type="submit" variant="contained" size="large" endIcon={<ArrowForwardIcon />}>
            Siguiente
          </Button>
        )}
      </Stack>
    </Paper>
  );
}
