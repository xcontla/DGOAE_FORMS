import { useState } from "react";
import {
  Divider,
  FormControlLabel,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Stack,
  Switch,
  Tooltip,
} from "@mui/material";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import CheckIcon from "@mui/icons-material/Check";
import { BRANCHING_TYPES } from "../../lib/formLogic.js";

/** Opción de menú que se activa o desactiva (se anuncia como casilla). */
function ToggleItem({ checked, onClick, disabled, primary, secondary }) {
  return (
    <MenuItem role="menuitemcheckbox" aria-checked={checked} onClick={onClick} disabled={disabled}>
      <ListItemIcon>{checked && <CheckIcon fontSize="small" />}</ListItemIcon>
      <ListItemText primary={primary} secondary={secondary} />
    </MenuItem>
  );
}

/** Pie de la tarjeta: copiar, borrar, obligatoria y más opciones. */
export default function QuestionToolbar({ question, sections, disabled, canDelete, onCopy, onDelete, update, onChange }) {
  const [menu, setMenu] = useState(null);
  const hasDescription = question.description !== undefined;
  const canBranch = BRANCHING_TYPES.includes(question.questionType);

  const toggleDescription = () => {
    setMenu(null);
    if (hasDescription) {
      const { description: _d, ...rest } = question;
      onChange(rest);
    } else update({ description: "" });
  };
  const toggleBranching = () => {
    setMenu(null);
    update({ branching: !question.branching });
  };

  return (
    <Stack direction="row" spacing={1} sx={{ justifyContent: "flex-end", alignItems: "center", flexWrap: "wrap" }}>
      <Tooltip title="Copiar pregunta">
        <span>
          <IconButton onClick={onCopy} disabled={disabled} aria-label="Copiar pregunta">
            <ContentCopyIcon />
          </IconButton>
        </span>
      </Tooltip>
      <Tooltip title={canDelete ? "Borrar pregunta" : "El formulario necesita al menos una pregunta"}>
        <span>
          <IconButton onClick={onDelete} disabled={disabled || !canDelete} aria-label="Borrar pregunta">
            <DeleteOutlineIcon />
          </IconButton>
        </span>
      </Tooltip>
      <Divider orientation="vertical" flexItem />
      <FormControlLabel
        label="Obligatoria"
        labelPlacement="start"
        disabled={disabled}
        control={<Switch checked={Boolean(question.required)} onChange={(e) => update({ required: e.target.checked })} />}
      />
      <IconButton
        aria-label="Más opciones de la pregunta"
        aria-haspopup="menu"
        aria-expanded={Boolean(menu)}
        onClick={(e) => setMenu(e.currentTarget)}
        disabled={disabled}
      >
        <MoreVertIcon />
      </IconButton>
      <Menu anchorEl={menu} open={Boolean(menu)} onClose={() => setMenu(null)}>
        <ToggleItem checked={hasDescription} onClick={toggleDescription} primary="Descripción" />
        {canBranch && (
          <ToggleItem
            checked={Boolean(question.branching)}
            onClick={toggleBranching}
            disabled={sections.length === 0 && !question.branching}
            primary="Ir a una sección según la respuesta"
            secondary={sections.length === 0 ? "Primero agrega secciones después de esta pregunta" : null}
          />
        )}
      </Menu>
    </Stack>
  );
}
