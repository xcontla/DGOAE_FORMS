import { useEffect, useState } from "react";
import { Link as RouterLink, useParams } from "react-router";
import { Alert, Box, Button } from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { formsApi } from "../api/client.js";
import FormShell from "../components/FormShell.jsx";
import FormRunner from "../components/FormRunner.jsx";
import Footer from "../components/Footer.jsx";
import { Loading, Message } from "../components/Status.jsx";

/** Vista previa "como usuario", con secciones y saltos. Las respuestas no se envían. */
export default function Preview() {
  const { id } = useParams();
  const [form, setForm] = useState(null);
  const [error, setError] = useState(null);
  const [finished, setFinished] = useState(false);
  const [round, setRound] = useState(0);

  useEffect(() => {
    formsApi
      .get(id)
      .then(({ form }) => setForm(form))
      .catch(setError);
  }, [id]);

  if (error) return <Message title="Formulario no encontrado">{error.message}</Message>;
  if (!form) return <Loading />;

  const back = (
    <Button component={RouterLink} to={`/form/${id}`} variant="contained" startIcon={<ArrowBackIcon />}>
      Regresar al editor
    </Button>
  );

  return (
    <>
      <FormShell name={form.name} description={form.description} pageTitle={`Vista previa: ${form.name}`}>
        <Alert severity="info">Vista previa: así verán el formulario quienes respondan. Las respuestas no se guardan.</Alert>
        {finished ? (
          <Alert
            severity="success"
            action={
              <Button
                color="inherit"
                onClick={() => {
                  setFinished(false);
                  setRound((r) => r + 1);
                }}
              >
                Empezar de nuevo
              </Button>
            }
          >
            Llegaste al final. En la vista previa las respuestas no se envían.
          </Alert>
        ) : (
          <FormRunner
            key={round}
            questions={form.questions}
            onSubmit={() => setFinished(true)}
            submitLabel="Terminar vista previa"
          />
        )}
        <Box>{back}</Box>
      </FormShell>
      <Footer />
    </>
  );
}
