import { Box, Stack, Typography } from "@mui/material";
import { CHOICE_TYPES, scaleRange } from "../../lib/formLogic.js";
import { TYPE_BY_VALUE } from "./types.js";
import OptionMark from "./OptionMark.jsx";

/** Resumen de la pregunta cuando la tarjeta está cerrada. */
export default function QuestionSummary({ question, number }) {
  const type = question.questionType;
  const typeInfo = TYPE_BY_VALUE[type];
  return (
    <Box>
      <Typography sx={{ fontWeight: 500 }}>
        {number}. {question.questionText || "Pregunta sin texto"}
        {question.required && <Typography component="span" color="error"> *</Typography>}
      </Typography>
      {question.image?.id && (
        <Typography variant="body2" color="text.secondary">
          [Imagen: {question.image.alt || "sin texto alternativo"}]
        </Typography>
      )}
      {CHOICE_TYPES.includes(type) &&
        [...question.options, ...(question.allowOther ? [{ optionText: "Otro…" }] : [])].map((o, i) => (
          <Stack key={i} direction="row" spacing={1} sx={{ alignItems: "center", ml: 1, mt: 0.5 }}>
            <OptionMark type={type} index={i} />
            <Typography variant="body2">
              {o.optionText}
              {o.image?.id && " 🖼"}
            </Typography>
          </Stack>
        ))}
      {!CHOICE_TYPES.includes(type) && typeInfo && (
        <Stack direction="row" spacing={1} sx={{ alignItems: "center", ml: 1, mt: 0.5, color: "text.secondary" }}>
          <typeInfo.Icon fontSize="small" />
          <Typography variant="body2">
            {typeInfo.label}
            {type === "grid" && ` (${question.rows?.length ?? 0} filas × ${question.options.length} columnas)`}
            {type === "scale" && ` (${scaleRange(question).min} a ${scaleRange(question).max})`}
          </Typography>
        </Stack>
      )}
    </Box>
  );
}
