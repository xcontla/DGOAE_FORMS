import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { Alert, Box, Button, Paper, Typography } from "@mui/material";
import SendIcon from "@mui/icons-material/Send";
import { publicApi } from "../api/client.js";
import FormShell from "../components/FormShell.jsx";
import QuestionField from "../components/QuestionField.jsx";
import Recaptcha from "../components/Recaptcha.jsx";
import Footer from "../components/Footer.jsx";
import { Loading, Message } from "../components/Status.jsx";

const SITE_KEY = import.meta.env.VITE_RECAPTCHA_SITE_KEY;

const isEmpty = (v) => (Array.isArray(v) ? v.length === 0 : !String(v ?? "").trim());

export default function ResponseForm() {
  const { global_id: publicId } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [answers, setAnswers] = useState({});
  const [missing, setMissing] = useState(new Set());
  const [captchaToken, setCaptchaToken] = useState(null);
  const [sending, setSending] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  useEffect(() => {
    const ctrl = new AbortController();
    publicApi
      .getForm(publicId)
      .then(({ form }) => setForm(form))
      .catch((err) => !ctrl.signal.aborted && setLoadError(err));
    return () => ctrl.abort();
  }, [publicId]);

  const setAnswer = (questionId, value) => {
    setAnswers((a) => ({ ...a, [questionId]: value }));
    setMissing((m) => {
      if (!m.has(questionId)) return m;
      const next = new Set(m);
      next.delete(questionId);
      return next;
    });
  };

  const submit = async (e) => {
    e.preventDefault();
    const required = form.questions.filter((q) => q.required && isEmpty(answers[q.id])).map((q) => q.id);
    setMissing(new Set(required));
    if (required.length > 0) {
      setSubmitError("Hay preguntas que debes responder; son requeridas para el formulario.");
      document.getElementById(`q-${required[0]}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    setSending(true);
    setSubmitError(null);
    try {
      await publicApi.submit(publicId, answers, captchaToken);
      navigate(`/submitted/${publicId}`, { replace: true });
    } catch (err) {
      setSubmitError(err.message);
      setSending(false);
    }
  };

  if (loadError) {
    return (
      <>
        <Box sx={{ flex: 1, px: 2 }}>
          <Message title="Formulario no encontrado">Revisa que el enlace o identificador sea correcto.</Message>
        </Box>
        <Footer />
      </>
    );
  }
  if (!form) return <Loading />;

  return (
    <>
      <FormShell name={form.name} description={form.description}>
        {!form.enabled || form.questions.length === 0 ? (
          <Paper sx={{ p: 3 }}>
            <Typography sx={{ fontSize: { xs: 18, md: 22 } }}>
              Este formulario no está recibiendo respuestas. Comunícate con el administrador para habilitarlo.
            </Typography>
          </Paper>
        ) : (
          <Box component="form" onSubmit={submit} noValidate sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {form.questions.map((q, i) => (
              <QuestionField
                key={q.id}
                question={q}
                index={i}
                value={answers[q.id]}
                onChange={(v) => setAnswer(q.id, v)}
                error={missing.has(q.id)}
              />
            ))}
            <Paper sx={{ p: 3, display: "flex", flexDirection: "column", gap: 2, alignItems: "flex-start" }}>
              {SITE_KEY && <Recaptcha siteKey={SITE_KEY} onChange={setCaptchaToken} />}
              {submitError && (
                <Alert severity="error" sx={{ width: "100%" }}>
                  {submitError}
                </Alert>
              )}
              <Button
                type="submit"
                variant="contained"
                size="large"
                endIcon={<SendIcon />}
                disabled={sending || (SITE_KEY && !captchaToken)}
              >
                {sending ? "Enviando…" : "Enviar respuesta"}
              </Button>
            </Paper>
          </Box>
        )}
      </FormShell>
      <Footer />
    </>
  );
}
