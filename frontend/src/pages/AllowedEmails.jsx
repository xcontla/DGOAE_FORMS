import { useCallback, useEffect, useState } from "react";
import { Alert, Container, Paper, Stack, Typography } from "@mui/material";
import { adminApi } from "../api/client.js";
import { useSession } from "../auth/SessionProvider.jsx";
import AppHeader from "../components/AppHeader.jsx";
import Footer from "../components/Footer.jsx";
import { useFeedback } from "../components/Feedback.jsx";
import { Main } from "../components/Page.jsx";
import { Loading, Message } from "../components/Status.jsx";
import { usePageTitle } from "../hooks/usePageTitle.js";
import AccessRules from "./admin/AccessRules.jsx";
import AllowForm from "./admin/AllowForm.jsx";
import AllowedList from "./admin/AllowedList.jsx";

/** Administración de acceso: reglas vigentes y lista de correos externos permitidos. */
export default function AllowedEmails() {
  usePageTitle("Usuarios y acceso");
  const { user } = useSession();
  const { notify, confirm } = useFeedback();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  const load = useCallback(
    () =>
      adminApi
        .allowedEmails()
        .then(setData)
        .catch(setError),
    [],
  );

  useEffect(() => {
    if (user?.admin) load();
  }, [user, load]);

  const allow = async (email, note) => {
    try {
      await adminApi.allow(email, note);
      notify(`${email} ya puede entrar.`);
      await load();
      return true;
    } catch (err) {
      notify(err.message, "error");
      return false;
    }
  };

  const revoke = async (email) => {
    const ok = await confirm("¿Quitar el acceso?", `${email} ya no podrá entrar. Sus formularios no se borran.`, {
      confirmText: "Quitar acceso",
      danger: true,
    });
    if (!ok) return;
    try {
      await adminApi.revoke(email);
      notify(`Se quitó el acceso a ${email}.`);
      await load();
    } catch (err) {
      notify(err.message, "error");
    }
  };

  let content;
  if (!user?.admin) {
    content = (
      <Message title="Solo para administradores">
        Los administradores se definen en el servidor. Si necesitas este permiso, pídelo al responsable del sistema.
      </Message>
    );
  } else if (error) {
    content = <Alert severity="error">No se pudo cargar la lista: {error.message}</Alert>;
  } else if (!data) {
    content = <Loading />;
  } else {
    content = (
      <Stack spacing={3}>
        <Typography component="h1" variant="h5">
          Usuarios y acceso
        </Typography>
        <AccessRules domains={data.domains} admins={data.admins} />
        <Paper component="section" aria-labelledby="externos" variant="outlined" sx={{ p: 3 }}>
          <Typography id="externos" component="h2" variant="h6" sx={{ mb: 2 }}>
            Correos externos permitidos ({data.items.length})
          </Typography>
          <Stack spacing={3}>
            <AllowForm onAllow={allow} />
            <AllowedList items={data.items} onRevoke={revoke} />
          </Stack>
        </Paper>
      </Stack>
    );
  }

  return (
    <>
      <AppHeader />
      <Main>
        <Container maxWidth="md" sx={{ py: 4 }}>
          {content}
        </Container>
      </Main>
      <Footer />
    </>
  );
}
