import { Typography } from "@mui/material";
import CheckBoxOutlineBlankIcon from "@mui/icons-material/CheckBoxOutlineBlank";
import RadioButtonUncheckedIcon from "@mui/icons-material/RadioButtonUnchecked";

/** Marca visual de una opción en el editor (círculo, casilla o número). */
const OptionMark = ({ type, index }) =>
  type === "checkbox" ? (
    <CheckBoxOutlineBlankIcon color="action" />
  ) : type === "radio" ? (
    <RadioButtonUncheckedIcon color="action" />
  ) : (
    <Typography color="text.secondary" sx={{ width: 24, textAlign: "right" }}>
      {index + 1}.
    </Typography>
  );

export default OptionMark;
