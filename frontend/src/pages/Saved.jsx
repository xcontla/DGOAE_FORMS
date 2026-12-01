import { useEffect, useState } from "react";
import { Link as RouterLink, useParams } from "react-router";
import { Alert, Button, Stack, Typography } from "@mui/material";
import { formsApi } from "../api/client.js";
import CopyField from "../components/CopyField.jsx";
import SuccessLayout from "../components/SuccessLayout.jsx";
import { shareUrlFor } from "../components/ShareDialog.jsx";

export default function Saved() {
  const { id } = useParams();
  const [form, setForm] = useState(null);

  useEffect(() => {
    formsApi
      .get(id)
      .then(({ form }) => setForm(form))
      .catch(() => setForm(null));
  }, [id]);

  return (
    <SuccessLayout title="Formulario guardado con éxito">
      {form && (
        <Stack spacing={3}>
          <Typography color="text.secondary" sx={{ fontSize: "1.2rem" }}>
            Copia el siguiente enlace para compartirlo:
          </Typography>
          <CopyField value={shareUrlFor(form.publicId)} />
          {!form.enabled && (
            <Alert severity="warning">
              El formulario aún no está publicado. Publícalo desde el editor para que pueda recibir respuestas.
            </Alert>
          )}
          <Stack direction="row" spacing={2}>
            <Button component={RouterLink} to="/" variant="contained" size="large">
              Regresar al Inicio
            </Button>
            <Button component={RouterLink} to={`/form/${id}`} size="large">
              Volver al editor
            </Button>
          </Stack>
        </Stack>
      )}
    </SuccessLayout>
  );
}
