import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Box, Chip, IconButton, InputBase, Paper, Stack, Tooltip, Typography } from "@mui/material";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import DragHandle from "./DragHandle.jsx";
import GoToSelect from "./question/GoToSelect.jsx";

/**
 * Inicio de una sección (página nueva). Al borrarla, sus preguntas pasan a la
 * sección anterior.
 */
export default function SectionCard({ section, label, total, open, disabled, onOpen, onChange, onDelete }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: section.id,
    disabled,
  });
  const update = (patch) => onChange({ ...section, ...patch });
  const name = label.toLowerCase();

  return (
    <Box
      ref={setNodeRef}
      component="section"
      aria-label={label}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      sx={{ mt: 2, opacity: isDragging ? 0.6 : 1 }}
    >
      <Chip
        label={`${label} de ${total}`}
        color="secondary"
        size="small"
        sx={{ borderBottomLeftRadius: 0, borderBottomRightRadius: 0, ml: 1 }}
      />
      <Paper
        sx={{ borderTop: 6, borderColor: "secondary.main", borderLeft: open ? 6 : 0, borderLeftColor: "#4285f4" }}
        onFocus={() => !open && onOpen()}
      >
        <DragHandle ref={setActivatorNodeRef} {...attributes} {...listeners} label={`Mover la ${name}`} disabled={disabled} />
        <Box sx={{ px: { xs: 2, sm: 3 }, pb: 2 }}>
          <InputBase
            value={section.questionText}
            onChange={(e) => update({ questionText: e.target.value })}
            placeholder="Título de la sección"
            fullWidth
            disabled={disabled}
            sx={{ fontSize: 22, fontWeight: 500 }}
            inputProps={{ "aria-label": `Título de la ${name}`, maxLength: 2000 }}
          />
          <InputBase
            value={section.description ?? ""}
            onChange={(e) => update({ description: e.target.value })}
            placeholder="Descripción (opcional)"
            fullWidth
            multiline
            disabled={disabled}
            sx={{ fontSize: 14, mt: 1 }}
            inputProps={{ "aria-label": `Descripción de la ${name}`, maxLength: 5000 }}
          />
          <Stack direction="row" sx={{ mt: 1, justifyContent: "flex-end" }}>
            <Tooltip title="Borrar sección (sus preguntas pasan a la sección anterior)">
              <span>
                <IconButton onClick={onDelete} disabled={disabled} aria-label={`Borrar la ${name}`}>
                  <DeleteOutlineIcon />
                </IconButton>
              </span>
            </Tooltip>
          </Stack>
        </Box>
      </Paper>
    </Box>
  );
}

/** Al final de las preguntas de una sección: qué sigue al terminarla. */
export function AfterSection({ section, label, laterSections, disabled, onChange }) {
  const name = label.toLowerCase();
  return (
    <Stack direction="row" spacing={1} sx={{ alignItems: "center", flexWrap: "wrap", px: 1 }}>
      <Typography variant="body2" color="text.secondary">
        Al terminar la {name}:
      </Typography>
      <GoToSelect
        value={section.goTo}
        sections={laterSections}
        disabled={disabled}
        label={`Qué sigue al terminar la ${name}`}
        onChange={(goTo) => onChange({ ...section, goTo })}
      />
    </Stack>
  );
}
