import { forwardRef } from "react";
import { Alert, Box, Link, Typography } from "@mui/material";

const focusQuestion = (id) => (e) => {
  e.preventDefault();
  const box = document.getElementById(`q-${id}`);
  box?.scrollIntoView({ behavior: "smooth", block: "center" });
  box?.querySelector("input, textarea, select")?.focus({ preventScroll: true });
};

/**
 * Resumen de errores al intentar avanzar: cada error es un enlace que lleva
 * el foco a su pregunta. Se anuncia y recibe el foco (ver FormRunner).
 */
const ErrorSummary = forwardRef(function ErrorSummary({ questions, errors, numbers }, ref) {
  if (questions.length === 0) return null;
  return (
    <Alert severity="error" ref={ref} tabIndex={-1} role="alert">
      <Typography sx={{ fontWeight: 600 }}>
        Revisa {questions.length === 1 ? "esta pregunta" : `estas ${questions.length} preguntas`} antes de continuar:
      </Typography>
      <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
        {questions.map((q) => (
          <li key={q.id}>
            <Link href={`#q-${q.id}`} onClick={focusQuestion(q.id)} color="inherit">
              {numbers[q.id]}. {q.questionText}: {errors[q.id]}
            </Link>
          </li>
        ))}
      </Box>
    </Alert>
  );
});

export default ErrorSummary;
