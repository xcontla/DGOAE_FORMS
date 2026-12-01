import {
  Box,
  Button,
  IconButton,
  InputBase,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { BRANCHING_TYPES, OTHER_TYPES } from "../../lib/formLogic.js";
import { ImageButton, ImageEditor } from "../ImageControl.jsx";
import { MAX_OPTIONS } from "./types.js";
import OptionMark from "./OptionMark.jsx";
import GoToSelect from "./GoToSelect.jsx";

/** Opciones de opción múltiple, casillas y listas: imagen, destino del salto y «Otro». */
export default function ChoiceOptions({ question, update, disabled, formId, sections }) {
  const type = question.questionType;
  const options = question.options;
  const setOption = (i, patch) => update({ options: options.map((o, j) => (j === i ? { ...o, ...patch } : o)) });
  const setImage = (i, image) =>
    update({
      options: options.map((o, j) => {
        if (j !== i) return o;
        const { image: _old, ...rest } = o;
        return image ? { ...rest, image } : rest;
      }),
    });
  const branching = Boolean(question.branching) && BRANCHING_TYPES.includes(type);

  return (
    <Box>
      {options.map((o, i) => (
        <Box key={i} sx={{ py: 0.5 }}>
          <Stack direction="row" spacing={1} sx={{ alignItems: "center", flexWrap: { xs: "wrap", sm: "nowrap" } }}>
            <OptionMark type={type} index={i} />
            <InputBase
              value={o.optionText}
              onChange={(e) => setOption(i, { optionText: e.target.value })}
              placeholder={`Opción ${i + 1}`}
              disabled={disabled}
              sx={{ flex: 1, minWidth: 140, borderBottom: 1, borderColor: "divider" }}
              inputProps={{ "aria-label": `Opción ${i + 1}`, maxLength: 500 }}
            />
            {type !== "dropdown" && !o.image && (
              <ImageButton formId={formId} size="small" label={`Agregar imagen a la opción ${i + 1}`} disabled={disabled} onUploaded={(img) => setImage(i, img)} />
            )}
            {branching && (
              <GoToSelect
                value={o.goTo}
                sections={sections}
                disabled={disabled}
                label={`Destino de la opción ${i + 1}`}
                onChange={(goTo) => setOption(i, { goTo })}
              />
            )}
            <Tooltip title="Borrar opción">
              <span>
                <IconButton
                  size="small"
                  aria-label={`Borrar opción ${i + 1}`}
                  disabled={disabled || options.length <= 1}
                  onClick={() => update({ options: options.filter((_, j) => j !== i) })}
                >
                  <CloseIcon fontSize="small" />
                </IconButton>
              </span>
            </Tooltip>
          </Stack>
          {o.image && (
            <Box sx={{ pl: 4 }}>
              <ImageEditor image={o.image} onChange={(img) => setImage(i, img)} disabled={disabled} maxHeight={160} />
            </Box>
          )}
        </Box>
      ))}

      {question.allowOther && (
        <Stack direction="row" spacing={1} sx={{ alignItems: "center", py: 0.5 }}>
          <OptionMark type={type} index={options.length} />
          <Typography color="text.secondary" sx={{ flex: 1, borderBottom: 1, borderStyle: "dotted", borderColor: "divider" }}>
            Otro: (quien responde escribe su opción)
          </Typography>
          <IconButton size="small" aria-label="Quitar la opción Otro" disabled={disabled} onClick={() => update({ allowOther: false })}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </Stack>
      )}

      <Stack direction="row" spacing={1} sx={{ mt: 1, alignItems: "center", flexWrap: "wrap" }}>
        {options.length < MAX_OPTIONS && (
          <Button
            size="small"
            disabled={disabled}
            onClick={() => update({ options: [...options, { optionText: `Opción ${options.length + 1}` }] })}
          >
            Agregar opción
          </Button>
        )}
        {OTHER_TYPES.includes(type) && !question.allowOther && (
          <>
            <Typography variant="body2" color="text.secondary">
              o
            </Typography>
            <Button size="small" disabled={disabled} onClick={() => update({ allowOther: true })}>
              agregar «Otro»
            </Button>
          </>
        )}
      </Stack>
    </Box>
  );
}
