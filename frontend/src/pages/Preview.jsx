import { useEffect, useState } from "react";
import { Link as RouterLink, useParams } from "react-router";
import { Alert, Box, Button } from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { formsApi } from "../api/client.js";
import FormShell from "../components/FormShell.jsx";
import QuestionField from "../components/QuestionField.jsx";
import Footer from "../components/Footer.jsx";
import { Loading, Message } from "../components/Status.jsx";

/** Vista previa "como usuario". Las respuestas no se envían. */
export default function Preview() {
  const { id } = useParams();
  const [form, setForm] = useState(null);
  const [error, setError] = useState(null);
  const [answers, setAnswers] = useState({});

  useEffect(() => {
    formsApi
      .get(id)
      .then(({ form }) => setForm(form))
      .catch(setError);
  }, [id]);

  if (error) return <Message title="Formulario no encontrado">{error.message}</Message>;
  if (!form) return <Loading />;

  return (
    <>
      <FormShell name={form.name} description={form.description}>
        <Alert severity="info">Vista previa: así verán el formulario quienes respondan. Las respuestas no se guardan.</Alert>
        {form.questions.map((q, i) => (
          <QuestionField
            key={q.id ?? i}
            question={q}
            index={i}
            value={answers[q.id]}
            onChange={(v) => setAnswers((a) => ({ ...a, [q.id]: v }))}
          />
        ))}
        <Box>
          <Button component={RouterLink} to={`/form/${id}`} variant="contained" startIcon={<ArrowBackIcon />}>
            Regresar
          </Button>
        </Box>
      </FormShell>
      <Footer />
    </>
  );
}
