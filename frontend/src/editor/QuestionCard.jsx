import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Box, ButtonBase, Divider, InputBase, Paper, Stack, Typography } from "@mui/material";
import { CHOICE_TYPES } from "../lib/formLogic.js";
import { ImageEditor } from "./ImageControl.jsx";
import DragHandle from "./DragHandle.jsx";
import { ANSWER_HINT, TYPE_BY_VALUE } from "./question/types.js";
import QuestionHeader from "./question/QuestionHeader.jsx";
import QuestionToolbar from "./question/QuestionToolbar.jsx";
import ChoiceOptions from "./question/ChoiceOptions.jsx";
import ScaleOptions from "./question/ScaleOptions.jsx";
import GridOptions from "./question/GridOptions.jsx";
import QuestionSummary from "./question/QuestionSummary.jsx";

/** Lo que se configura según el tipo: opciones, escala, cuadrícula o nada. */
function AnswerSettings({ question, update, disabled, formId, sections }) {
  const type = question.questionType;
  if (CHOICE_TYPES.includes(type)) {
    return <ChoiceOptions question={question} update={update} disabled={disabled} formId={formId} sections={sections} />;
  }
  if (type === "scale") return <ScaleOptions question={question} update={update} disabled={disabled} />;
  if (type === "grid") return <GridOptions question={question} update={update} disabled={disabled} />;
  const TypeIcon = TYPE_BY_VALUE[type]?.Icon;
  return (
    <Stack direction="row" spacing={1} sx={{ alignItems: "center", color: "text.secondary" }}>
      {TypeIcon && <TypeIcon aria-hidden />}
      <Typography variant="body2">{ANSWER_HINT[type]}</Typography>
    </Stack>
  );
}

/**
 * Una pregunta del editor: resumen cuando está cerrada (un botón que la
 * abre, también con el teclado) y edición cuando está abierta.
 */
export default function QuestionCard({ question, number, formId, sections, open, disabled, onOpen, onChange, onCopy, onDelete, canDelete }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: question.id,
    disabled,
  });

  const update = (patch) => onChange({ ...question, ...patch });
  const setImage = (image) => {
    const { image: _old, ...rest } = question;
    onChange(image ? { ...rest, image } : rest);
  };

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
    >
      <DragHandle ref={setActivatorNodeRef} {...attributes} {...listeners} label={`Mover la pregunta ${number}`} disabled={disabled} />

      {!open ? (
        // component="div": el resumen lleva párrafos, que no pueden ir dentro de <button>.
        <ButtonBase
          component="div"
          onClick={onOpen}
          disabled={disabled}
          aria-label={`Editar la pregunta ${number}: ${question.questionText || "sin texto"}`}
          sx={{ display: "block", width: "100%", textAlign: "left", px: 3, pb: 2, borderRadius: 1 }}
        >
          <QuestionSummary question={question} number={number} />
        </ButtonBase>
      ) : (
        <Box sx={{ px: { xs: 2, sm: 3 }, pb: 2 }}>
          <QuestionHeader
            question={question}
            number={number}
            formId={formId}
            disabled={disabled}
            update={update}
            onChange={onChange}
            setImage={setImage}
          />
          {question.description !== undefined && (
            <InputBase
              value={question.description}
              onChange={(e) => update({ description: e.target.value })}
              placeholder="Descripción o instrucciones (opcional)"
              fullWidth
              multiline
              disabled={disabled}
              sx={{ mt: 1, px: 1.5, fontSize: 14, borderBottom: 1, borderColor: "divider" }}
              inputProps={{ "aria-label": "Descripción de la pregunta", maxLength: 5000 }}
            />
          )}
          <ImageEditor image={question.image} onChange={setImage} disabled={disabled} />
          <Box sx={{ mt: 2 }}>
            <AnswerSettings question={question} update={update} disabled={disabled} formId={formId} sections={sections} />
          </Box>
          <Divider sx={{ my: 2 }} />
          <QuestionToolbar
            question={question}
            sections={sections}
            disabled={disabled}
            canDelete={canDelete}
            onCopy={onCopy}
            onDelete={onDelete}
            update={update}
            onChange={onChange}
          />
        </Box>
      )}
    </Paper>
  );
}
