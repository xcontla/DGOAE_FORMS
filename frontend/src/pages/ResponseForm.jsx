import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { Paper, Typography } from "@mui/material";
import { Main } from "../components/Page.jsx";
import { publicApi } from "../api/client.js";
import FormShell from "../components/FormShell.jsx";
import FormRunner from "../components/FormRunner.jsx";
import Recaptcha from "../components/Recaptcha.jsx";
import Footer from "../components/Footer.jsx";
import { Loading, Message } from "../components/Status.jsx";

const SITE_KEY = import.meta.env.VITE_RECAPTCHA_SITE_KEY;

export default function ResponseForm() {
  const { global_id: publicId } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [loadError, setLoadError] = useState(null);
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

  const submit = async (answers) => {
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
        <Main sx={{ px: 2 }}>
          <Message title="Formulario no encontrado">Revisa que el enlace o identificador sea correcto.</Message>
        </Main>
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
          <FormRunner
            questions={form.questions}
            onSubmit={submit}
            sending={sending}
            submitError={submitError}
            submitDisabled={Boolean(SITE_KEY && !captchaToken)}
            extra={SITE_KEY && <Recaptcha siteKey={SITE_KEY} onChange={setCaptchaToken} />}
          />
        )}
      </FormShell>
      <Footer />
    </>
  );
}
