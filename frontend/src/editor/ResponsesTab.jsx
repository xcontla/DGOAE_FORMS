import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Container,
  Pagination,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import DownloadIcon from "@mui/icons-material/Download";
import { formsApi } from "../api/client.js";
import { useFeedback } from "../components/Feedback.jsx";
import { Loading } from "../components/Status.jsx";

const PER_PAGE = 5;
const dateTime = new Intl.DateTimeFormat("es-MX", { dateStyle: "medium", timeStyle: "short" });

export function DownloadExcelButton({ form, disabled }) {
  const { notify } = useFeedback();
  const [busy, setBusy] = useState(false);
  const download = async () => {
    setBusy(true);
    try {
      await formsApi.downloadExcel(form.id, form.name);
    } catch (err) {
      notify(err.message, "error");
    } finally {
      setBusy(false);
    }
  };
  return (
    <Button variant="contained" startIcon={<DownloadIcon />} onClick={download} disabled={disabled || busy}>
      Descargar en Excel
    </Button>
  );
}

export default function ResponsesTab({ data, error }) {
  const [page, setPage] = useState(1);
  const [view, setView] = useState("cards");

  if (error) return <Alert severity="error" sx={{ m: 3 }}>{error.message}</Alert>;
  if (!data) return <Loading label="Cargando respuestas…" />;

  const { form, columns, submissions } = data;
  const pages = Math.max(1, Math.ceil(submissions.length / PER_PAGE));
  const visible = submissions.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return (
    <Box sx={{ bgcolor: "background.default", flex: 1, py: 3 }}>
      <Container maxWidth={view === "table" ? "xl" : "md"}>
        <Paper sx={{ p: 3, borderTop: 8, borderColor: "primary.main", mb: 2 }}>
          <Typography sx={{ fontSize: 26, fontWeight: 700 }}>Cuestionario: {form.name}</Typography>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ justifyContent: "space-between", alignItems: { sm: "center" }, mt: 1 }}>
            <Typography sx={{ fontSize: 20 }}>Total de respuestas: {submissions.length}</Typography>
            <Stack direction="row" spacing={1}>
              <ToggleButtonGroup size="small" exclusive value={view} onChange={(_, v) => v && setView(v)}>
                <ToggleButton value="cards">Individual</ToggleButton>
                <ToggleButton value="table">Tabla</ToggleButton>
              </ToggleButtonGroup>
              <DownloadExcelButton form={form} disabled={submissions.length === 0} />
            </Stack>
          </Stack>
        </Paper>

        {submissions.length === 0 ? (
          <Paper sx={{ p: 4 }}>
            <Typography variant="h6">No hay respuestas por mostrar</Typography>
          </Paper>
        ) : view === "table" ? (
          <TableContainer component={Paper} sx={{ maxHeight: "70vh" }}>
            <Table stickyHeader size="small">
              <TableHead>
                <TableRow>
                  <TableCell>#</TableCell>
                  <TableCell>Fecha</TableCell>
                  {columns.map((c) => (
                    <TableCell key={c.key} sx={{ minWidth: 160 }}>
                      {c.header}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {submissions.map((s, i) => (
                  <TableRow key={s.id} hover>
                    <TableCell>{i + 1}</TableCell>
                    <TableCell sx={{ whiteSpace: "nowrap" }}>{dateTime.format(new Date(s.createdAt))}</TableCell>
                    {columns.map((c) => (
                      <TableCell key={c.key}>{s.values[c.key] ?? ""}</TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        ) : (
          <Stack spacing={2}>
            {visible.map((s, i) => (
              <Paper key={s.id} sx={{ p: 3, border: 1, borderColor: "divider", borderRadius: 4 }}>
                <Stack direction="row" sx={{ justifyContent: "space-between", mb: 1 }}>
                  <Typography sx={{ fontWeight: 700 }}>Respuesta {(page - 1) * PER_PAGE + i + 1}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {dateTime.format(new Date(s.createdAt))}
                  </Typography>
                </Stack>
                {columns.map((c, ci) => (
                  <Typography key={c.key} sx={{ py: 0.5 }}>
                    <strong>
                      {ci + 1}. {c.header}:
                    </strong>{" "}
                    {s.values[c.key] || (
                      <Typography component="em" color="text.secondary">
                        Sin respuesta
                      </Typography>
                    )}
                  </Typography>
                ))}
              </Paper>
            ))}
            <Stack sx={{ alignItems: "center" }}>
              <Pagination count={pages} page={page} onChange={(_, p) => setPage(p)} color="secondary" />
            </Stack>
          </Stack>
        )}
      </Container>
    </Box>
  );
}
