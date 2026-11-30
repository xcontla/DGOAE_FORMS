import { useEffect, useMemo, useRef, useState } from "react";
import { Box, Typography } from "@mui/material";
import QuestionField from "./QuestionField.jsx";
import SectionHeader from "./question/SectionHeader.jsx";
import ErrorSummary from "./runner/ErrorSummary.jsx";
import { PageButtons, PageProgress, RequiredNote } from "./runner/PageControls.jsx";
import { prefersReducedMotion, visuallyHidden } from "../lib/a11y.js";
import { buildSubmission, isQuestion, otherKey, pagePath, questionError, splitPages } from "../lib/formLogic.js";

/**
 * Recorre un formulario página por página (una por sección), siguiendo los
 * saltos según las respuestas. Valida cada página antes de avanzar.
 *
 * `onSubmit(payload)` recibe las respuestas listas para la API. `extra` se
 * muestra en la última página, antes del botón de enviar (p. ej. reCAPTCHA).
 */
export default function FormRunner({
  questions,
  onSubmit,
  sending,
  submitError,
  submitDisabled,
  extra,
  submitLabel = "Enviar respuesta",
}) {
  const [answers, setAnswers] = useState({});
  const [flagged, setFlagged] = useState(() => new Set());
  const [pos, setPos] = useState(0);
  const [showSummary, setShowSummary] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const headingRef = useRef(null);
  const summaryRef = useRef(null);
  const moved = useRef(false);

  const pages = useMemo(() => splitPages(questions), [questions]);
  const numbers = useMemo(() => {
    const map = {};
    questions.filter(isQuestion).forEach((q, i) => (map[q.id] = i + 1));
    return map;
  }, [questions]);
  const hasRequired = questions.some((q) => isQuestion(q) && q.required);

  const path = pagePath(pages, answers);
  const current = Math.min(pos, path.length - 1);
  const page = pages[path[current]];
  const isLast = current === path.length - 1;
  const multiPage = pages.length > 1;

  // Al cambiar de página: subir y llevar el foco al título para lectores de pantalla.
  useEffect(() => {
    if (!moved.current) return;
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    headingRef.current?.focus({ preventScroll: true });
  }, [current]);

  // Tras un intento fallido de avanzar, el foco va al resumen de errores.
  useEffect(() => {
    if (attempt > 0) summaryRef.current?.focus();
  }, [attempt]);

  // Las preguntas que fallaron se vuelven a revisar en cada cambio: el error
  // desaparece en cuanto se corrige.
  const errors = {};
  for (const q of page.questions) if (flagged.has(q.id)) errors[q.id] = questionError(q, answers);

  const setValue = (key, value) => setAnswers((a) => ({ ...a, [key]: value }));

  const validatePage = () => {
    const found = page.questions.filter((q) => questionError(q, answers)).map((q) => q.id);
    const ok = found.length === 0;
    setFlagged(new Set(found));
    setShowSummary(!ok);
    if (!ok) setAttempt((n) => n + 1);
    return ok;
  };

  const go = (delta) => {
    moved.current = true;
    setShowSummary(false);
    setPos(current + delta);
  };

  const submit = (e) => {
    e.preventDefault();
    if (!validatePage()) return;
    if (isLast) onSubmit(buildSubmission(questions, answers));
    else go(1);
  };

  return (
    <Box component="form" onSubmit={submit} noValidate sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
      {multiPage && <PageProgress current={current} total={path.length} />}
      {hasRequired && current === 0 && <RequiredNote />}

      {page.section ? (
        <SectionHeader section={page.section} headingRef={headingRef} />
      ) : (
        multiPage && (
          <Typography ref={headingRef} tabIndex={-1} component="h2" sx={visuallyHidden}>
            Página {current + 1}
          </Typography>
        )
      )}

      {showSummary && (
        <ErrorSummary
          ref={summaryRef}
          questions={page.questions.filter((q) => errors[q.id])}
          errors={errors}
          numbers={numbers}
        />
      )}

      {page.questions.map((q) => (
        <QuestionField
          key={q.id}
          question={q}
          number={numbers[q.id]}
          value={answers[q.id]}
          otherText={answers[otherKey(q.id)]}
          onChange={(v) => setValue(q.id, v)}
          onOtherChange={(v) => setValue(otherKey(q.id), v)}
          error={errors[q.id] ?? null}
        />
      ))}

      <PageButtons
        canGoBack={current > 0}
        isLast={isLast}
        onBack={() => go(-1)}
        sending={sending}
        submitDisabled={submitDisabled}
        submitLabel={submitLabel}
        submitError={submitError}
        extra={extra}
      />
    </Box>
  );
}
