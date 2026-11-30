import { InputBase, ListItemIcon, MenuItem, Select, Stack, Typography } from "@mui/material";
import { ImageButton } from "../ImageControl.jsx";
import { QUESTION_TYPES, changeType } from "./types.js";

/** Número, enunciado, botón de imagen y tipo de pregunta. */
export default function QuestionHeader({ question, number, formId, disabled, update, onChange, setImage }) {
  return (
    <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ alignItems: { sm: "center" } }}>
      <Typography aria-hidden>{number}.</Typography>
      <InputBase
        value={question.questionText}
        onChange={(e) => update({ questionText: e.target.value })}
        placeholder="Escribe una pregunta"
        fullWidth
        multiline
        autoFocus
        disabled={disabled}
        sx={{ flex: 1, bgcolor: "#f1f3f4", px: 1.5, py: 1, borderBottom: 2, borderColor: "primary.main" }}
        inputProps={{ "aria-label": `Texto de la pregunta ${number}`, maxLength: 2000 }}
      />
      {!question.image && (
        <ImageButton formId={formId} disabled={disabled} label="Agregar imagen a la pregunta" onUploaded={setImage} />
      )}
      <Select
        size="small"
        value={question.questionType}
        disabled={disabled}
        onChange={(e) => onChange(changeType(question, e.target.value))}
        sx={{ minWidth: 240 }}
        inputProps={{ "aria-label": "Tipo de pregunta" }}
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
  );
}
