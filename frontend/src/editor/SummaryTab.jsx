import { Alert, Box, Container, Paper, Stack, Typography } from "@mui/material";
import { Loading } from "../components/Status.jsx";
import { DownloadExcelButton } from "./ResponsesTab.jsx";
import { summarize } from "./summary.js";
import BarSummary from "./summary/BarSummary.jsx";
import GridSummary from "./summary/GridSummary.jsx";

export default function SummaryTab({ data, error }) {
  if (error) return <Alert severity="error" sx={{ m: 3 }}>{error.message}</Alert>;
  if (!data) return <Loading label="Cargando resumen…" />;

  const { form, submissions } = data;
  const charts = summarize(form.questions, submissions);

  return (
    <Box sx={{ bgcolor: "background.default", flex: 1, py: 3 }}>
      <Container maxWidth="md">
        <Paper sx={{ p: 3, borderTop: 8, borderColor: "primary.main", mb: 2 }}>
          <Typography component="h2" sx={{ fontSize: 24 }}>
            Resumen de las respuestas
          </Typography>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={2}
            sx={{ justifyContent: "space-between", alignItems: { sm: "center" }, mt: 1 }}
          >
            <Typography>Total de aplicaciones: {submissions.length}</Typography>
            <DownloadExcelButton form={form} disabled={submissions.length === 0} />
          </Stack>
        </Paper>

        {charts.length === 0 && (
          <Paper sx={{ p: 3 }}>
            <Typography color="text.secondary">
              Las gráficas se generan para preguntas de opción múltiple, casillas, listas desplegables, escalas y
              cuadrículas.
            </Typography>
          </Paper>
        )}

        <Stack spacing={2}>
          {charts.map(({ question, answered, kind, data: rows, columns, rows: gridRows }) => (
            <Paper key={question.id} component="section" aria-labelledby={`resumen-${question.id}`} sx={{ p: 3 }}>
              <Typography id={`resumen-${question.id}`} component="h3" sx={{ fontWeight: 600 }}>
                {question.questionText}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {answered} respuesta{answered === 1 ? "" : "s"}
              </Typography>
              {answered === 0 ? (
                <Typography color="text.secondary">No hay datos disponibles para graficar.</Typography>
              ) : kind === "grid" ? (
                <GridSummary title={question.questionText} columns={columns} rows={gridRows} />
              ) : (
                <BarSummary title={question.questionText} rows={rows} answered={answered} />
              )}
            </Paper>
          ))}
        </Stack>
      </Container>
    </Box>
  );
}
