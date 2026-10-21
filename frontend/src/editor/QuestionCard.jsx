import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Box,
  Button,
  Divider,
  FormControlLabel,
  IconButton,
  InputBase,
  ListItemIcon,
  MenuItem,
  Paper,
  Select,
  Stack,
  Switch,
  Tooltip,
  Typography,
} from "@mui/material";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import CloseIcon from "@mui/icons-material/Close";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import SubjectIcon from "@mui/icons-material/Subject";
import CheckBoxIcon from "@mui/icons-material/CheckBox";
import RadioButtonCheckedIcon from "@mui/icons-material/RadioButtonChecked";
import CheckBoxOutlineBlankIcon from "@mui/icons-material/CheckBoxOutlineBlank";
import RadioButtonUncheckedIcon from "@mui/icons-material/RadioButtonUnchecked";
import ShortTextIcon from "@mui/icons-material/ShortText";

export const MAX_OPTIONS = 20;

export const QUESTION_TYPES = [
  { value: "text", label: "Párrafo (texto)", Icon: SubjectIcon },
  { value: "checkbox", label: "Casilla de Verificación", Icon: CheckBoxIcon },
  { value: "radio", label: "Opción Múltiple", Icon: RadioButtonCheckedIcon },
];

const OptionMark = ({ type }) =>
  type === "checkbox" ? (
    <CheckBoxOutlineBlankIcon color="action" />
  ) : type === "radio" ? (
    <RadioButtonUncheckedIcon color="action" />
  ) : (
    <ShortTextIcon color="action" />
  );

/** Una pregunta del editor: resumen cuando está cerrada, edición cuando está abierta. */
export default function QuestionCard({ question, index, open, disabled, onOpen, onChange, onCopy, onDelete, canDelete }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: question.id,
    disabled,
  });

  const update = (patch) => onChange({ ...question, ...patch });
  const setOption = (i, optionText) =>
    update({ options: question.options.map((o, j) => (j === i ? { ...o, optionText } : o)) });
  const isText = question.questionType === "text";

  return (
    <Paper
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      sx={{
        position: "relative",
        borderLeft: open ? 6 : 0,
        borderColor: "#4285f4",
        opacity: isDragging ? 0.6 : 1,
        zIndex: isDragging ? 1 : "auto",
      }}
      onClick={() => !open && onOpen()}
    >
      <Box sx={{ display: "flex", justifyContent: "center" }}>
        <IconButton
          ref={setActivatorNodeRef}
          {...attributes}
          {...listeners}
          size="small"
          aria-label="Arrastrar para reordenar"
          disabled={disabled}
          sx={{ cursor: disabled ? "default" : "grab", transform: "rotate(90deg)", color: "#bcc3c6" }}
          onClick={(e) => e.stopPropagation()}
        >
          <DragIndicatorIcon fontSize="small" />
        </IconButton>
      </Box>

      {!open ? (
        <Box sx={{ px: 3, pb: 2, cursor: disabled ? "default" : "pointer" }}>
          <Typography sx={{ fontWeight: 500 }}>
            {index + 1}. {question.questionText || "Pregunta sin texto"}
            {question.required && <Typography component="span" color="error"> *</Typography>}
          </Typography>
          {!isText &&
            question.options.map((o, i) => (
              <Stack key={i} direction="row" spacing={1} sx={{ alignItems: "center", ml: 1, mt: 0.5 }}>
                <OptionMark type={question.questionType} />
                <Typography variant="body2">{o.optionText}</Typography>
              </Stack>
            ))}
        </Box>
      ) : (
        <Box sx={{ px: 3, pb: 2 }}>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ alignItems: { sm: "center" } }}>
            <Typography title="Número de pregunta">{index + 1}.</Typography>
            <InputBase
              value={question.questionText}
              onChange={(e) => update({ questionText: e.target.value })}
              placeholder="Escribe una pregunta"
              fullWidth
              autoFocus
              disabled={disabled}
              sx={{ flex: 1, bgcolor: "#f1f3f4", px: 1.5, py: 1, borderBottom: 2, borderColor: "primary.main" }}
              inputProps={{ "aria-label": "Texto de la pregunta", maxLength: 2000 }}
            />
            <Select
              size="small"
              value={question.questionType}
              disabled={disabled}
              onChange={(e) => {
                const questionType = e.target.value;
                const options =
                  questionType !== "text" && question.options.length === 0 ? [{ optionText: "Opción 1" }] : question.options;
                update({ questionType, options });
              }}
              sx={{ minWidth: 230 }}
              aria-label="Tipo de pregunta"
            >
              {QUESTION_TYPES.map(({ value, label, Icon }) => (
                <MenuItem key={value} value={value}>
                  <ListItemIcon sx={{ minWidth: 32, verticalAlign: "middle" }}>
                    <Icon fontSize="small" />
                  </ListItemIcon>
                  {label}
                </MenuItem>
              ))}
            </Select>
          </Stack>

          <Box sx={{ mt: 2 }}>
            {isText ? (
              <Stack direction="row" spacing={1} sx={{ alignItems: "center", color: "text.secondary" }}>
                <ShortTextIcon />
                <Typography variant="body2">Respuesta de texto</Typography>
              </Stack>
            ) : (
              question.options.map((o, i) => (
                <Stack
                  key={i}
                  direction="row"
                  spacing={1}
                  sx={{ alignItems: "center", py: 0.5, "&:hover": { outline: "1px solid", outlineColor: "secondary.main" } }}
                >
                  <OptionMark type={question.questionType} />
                  <InputBase
                    value={o.optionText}
                    onChange={(e) => setOption(i, e.target.value)}
                    placeholder="Escribe una Respuesta"
                    disabled={disabled}
                    sx={{ flex: 1 }}
                    inputProps={{ "aria-label": `Opción ${i + 1}`, maxLength: 500 }}
                  />
                  <Tooltip title="Borrar Opción">
                    <span>
                      <IconButton
                        size="small"
                        disabled={disabled || question.options.length <= 1}
                        onClick={() => update({ options: question.options.filter((_, j) => j !== i) })}
                      >
                        <CloseIcon fontSize="small" />
                      </IconButton>
                    </span>
                  </Tooltip>
                </Stack>
              ))
            )}
            {!isText && question.options.length < MAX_OPTIONS && (
              <Button
                size="small"
                disabled={disabled}
                onClick={() => update({ options: [...question.options, { optionText: `Opción ${question.options.length + 1}` }] })}
                sx={{ mt: 1, color: "#4285f4" }}
              >
                Agregar Opción
              </Button>
            )}
          </Box>

          <Divider sx={{ my: 2 }} />
          <Stack direction="row" spacing={1} sx={{ justifyContent: "flex-end", alignItems: "center" }}>
            <Tooltip title="Copiar Pregunta">
              <span>
                <IconButton onClick={onCopy} disabled={disabled}>
                  <ContentCopyIcon />
                </IconButton>
              </span>
            </Tooltip>
            <Tooltip title="Borrar Pregunta">
              <span>
                <IconButton onClick={onDelete} disabled={disabled || !canDelete}>
                  <DeleteOutlineIcon />
                </IconButton>
              </span>
            </Tooltip>
            <Divider orientation="vertical" flexItem />
            <FormControlLabel
              title="Pregunta Obligatoria"
              label="Requerido"
              labelPlacement="start"
              disabled={disabled}
              control={<Switch checked={Boolean(question.required)} onChange={(e) => update({ required: e.target.checked })} />}
            />
          </Stack>
        </Box>
      )}
    </Paper>
  );
}
