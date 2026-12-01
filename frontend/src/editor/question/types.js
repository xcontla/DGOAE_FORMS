import SubjectIcon from "@mui/icons-material/Subject";
import ShortTextIcon from "@mui/icons-material/ShortText";
import CheckBoxIcon from "@mui/icons-material/CheckBox";
import RadioButtonCheckedIcon from "@mui/icons-material/RadioButtonChecked";
import ArrowDropDownCircleIcon from "@mui/icons-material/ArrowDropDownCircleOutlined";
import LinearScaleIcon from "@mui/icons-material/LinearScale";
import GridOnIcon from "@mui/icons-material/GridOn";
import EventIcon from "@mui/icons-material/Event";
import NumbersIcon from "@mui/icons-material/Numbers";
import AlternateEmailIcon from "@mui/icons-material/AlternateEmail";
import PhoneIcon from "@mui/icons-material/Phone";
import { BRANCHING_TYPES, CHOICE_TYPES, OTHER_TYPES } from "../../lib/formLogic.js";

export const MAX_OPTIONS = 50;
export const MAX_ROWS = 30;

export const QUESTION_TYPES = [
  { value: "short", label: "Respuesta corta", Icon: ShortTextIcon },
  { value: "text", label: "Párrafo", Icon: SubjectIcon },
  { value: "radio", label: "Opción múltiple", Icon: RadioButtonCheckedIcon },
  { value: "checkbox", label: "Casillas de verificación", Icon: CheckBoxIcon },
  { value: "dropdown", label: "Lista desplegable", Icon: ArrowDropDownCircleIcon },
  { value: "scale", label: "Escala lineal", Icon: LinearScaleIcon },
  { value: "grid", label: "Cuadrícula de opción múltiple", Icon: GridOnIcon },
  { value: "date", label: "Fecha", Icon: EventIcon },
  { value: "number", label: "Número", Icon: NumbersIcon },
  { value: "email", label: "Correo electrónico", Icon: AlternateEmailIcon },
  { value: "phone", label: "Teléfono", Icon: PhoneIcon },
];
export const TYPE_BY_VALUE = Object.fromEntries(QUESTION_TYPES.map((t) => [t.value, t]));

export const ANSWER_HINT = {
  short: "Texto de respuesta corta",
  text: "Texto de respuesta larga",
  date: "Día, mes y año",
  number: "Solo números (se valida el formato)",
  email: "Correo electrónico (se valida el formato)",
  phone: "Teléfono (se valida el formato)",
};

/** Al cambiar de tipo se completan los datos que el nuevo tipo necesita. */
export function changeType(question, questionType) {
  const next = { ...question, questionType };
  const needsOptions = CHOICE_TYPES.includes(questionType) || questionType === "grid";
  if (needsOptions && question.options.length === 0) {
    next.options = [{ optionText: questionType === "grid" ? "Columna 1" : "Opción 1" }];
  }
  if (questionType === "grid" && !question.rows?.length) next.rows = [{ text: "Fila 1" }];
  if (!BRANCHING_TYPES.includes(questionType)) delete next.branching;
  if (!OTHER_TYPES.includes(questionType)) delete next.allowOther;
  return next;
}
