import { Alert, Box, Container, Paper, Stack, Typography } from "@mui/material";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Loading } from "../components/Status.jsx";
import { DownloadExcelButton } from "./ResponsesTab.jsx";
import { summarize } from "./summary.js";

export default function SummaryTab({ data, error }) {
  if (error) return <Alert severity="error" sx={{ m: 3 }}>{error.message}</Alert>;
  if (!data) return <Loading label="Cargando resumen…" />;

  const { form, submissions } = data;
  const charts = summarize(form.questions, submissions);

  return (
    <Box sx={{ bgcolor: "background.default", flex: 1, py: 3 }}>
      <Container maxWidth="md">
        <Paper sx={{ p: 3, borderTop: 8, borderColor: "primary.main", mb: 2 }}>
          <Typography sx={{ fontSize: 24 }}>Resumen de las respuestas</Typography>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ justifyContent: "space-between", alignItems: { sm: "center" }, mt: 1 }}>
            <Typography>Total de aplicaciones: {submissions.length}</Typography>
            <DownloadExcelButton form={form} disabled={submissions.length === 0} />
          </Stack>
        </Paper>

        {charts.length === 0 && (
          <Paper sx={{ p: 3 }}>
            <Typography color="text.secondary">
              Las gráficas se generan para preguntas de opción múltiple y casillas de verificación.
            </Typography>
          </Paper>
        )}

        <Stack spacing={2}>
          {charts.map(({ question, answered, data: rows }) => (
            <Paper key={question.id} sx={{ p: 3 }}>
              <Typography sx={{ fontWeight: 600 }}>{question.questionText}</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {answered} respuesta{answered === 1 ? "" : "s"}
              </Typography>
              {answered === 0 ? (
                <Typography color="text.secondary">No hay datos disponibles para graficar.</Typography>
              ) : (
                <ResponsiveContainer width="100%" height={Math.max(160, rows.length * 44)}>
                  <BarChart data={rows} layout="vertical" margin={{ left: 16, right: 24 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                    <XAxis type="number" allowDecimals={false} />
                    <YAxis type="category" dataKey="option" width={160} tick={{ fontSize: 13 }} />
                    <Tooltip formatter={(v) => [v, "Respuestas"]} />
                    <Bar dataKey="count" fill="#6e2594" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </Paper>
          ))}
        </Stack>
      </Container>
    </Box>
  );
}
