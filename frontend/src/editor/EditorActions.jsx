import { Button, Paper, Stack, Tooltip } from "@mui/material";
import SaveIcon from "@mui/icons-material/Save";
import DeleteIcon from "@mui/icons-material/Delete";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutlineOutlined";
import ViewAgendaIcon from "@mui/icons-material/ViewAgendaOutlined";
import PublishIcon from "@mui/icons-material/Publish";
import UnpublishedIcon from "@mui/icons-material/Unpublished";

/** Barra lateral para agregar preguntas y secciones. */
export function AddToolbar({ onAddQuestion, onAddSection }) {
  return (
    <Paper component="nav" aria-label="Agregar al formulario" sx={{ position: "sticky", top: 96 }}>
      <Stack>
        <Tooltip title="Agregar pregunta" placement="left">
          <Button onClick={onAddQuestion} sx={{ minWidth: 0, p: 1 }} aria-label="Agregar pregunta">
            <AddCircleOutlineIcon />
          </Button>
        </Tooltip>
        <Tooltip title="Agregar sección (página nueva)" placement="left">
          <Button onClick={onAddSection} sx={{ minWidth: 0, p: 1 }} aria-label="Agregar sección">
            <ViewAgendaIcon />
          </Button>
        </Tooltip>
      </Stack>
    </Paper>
  );
}

/** Guardar, publicar o deshabilitar, y borrar el formulario. */
export function FormActions({ busy, locked, responseCount, onSave, onPublish, onUnpublish, onRemove }) {
  const cannotDelete = responseCount > 0;
  return (
    <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ justifyContent: "space-between", mt: 4 }}>
      <Button variant="contained" size="large" startIcon={<SaveIcon />} onClick={onSave} disabled={busy || locked}>
        Guardar formulario
      </Button>
      {locked ? (
        <Button variant="outlined" startIcon={<UnpublishedIcon />} onClick={onUnpublish} disabled={busy}>
          Deshabilitar formulario
        </Button>
      ) : (
        <Button variant="outlined" color="secondary" startIcon={<PublishIcon />} onClick={onPublish} disabled={busy}>
          Guardar y publicar
        </Button>
      )}
      <Tooltip title={cannotDelete ? "No se puede borrar un formulario con respuestas" : ""}>
        <span>
          <Button
            variant="contained"
            color="error"
            startIcon={<DeleteIcon />}
            onClick={onRemove}
            disabled={busy || locked || cannotDelete}
          >
            Borrar Formulario
          </Button>
        </span>
      </Tooltip>
    </Stack>
  );
}
