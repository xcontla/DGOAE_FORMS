import { useState } from "react";
import { Alert, Box, Container, Stack, Typography } from "@mui/material";
import { formsApi } from "../api/client.js";
import { useSession } from "../auth/SessionProvider.jsx";
import AppHeader from "../components/AppHeader.jsx";
import Footer from "../components/Footer.jsx";
import ShareDialog, { shareUrlFor } from "../components/ShareDialog.jsx";
import { useFeedback } from "../components/Feedback.jsx";
import { Loading } from "../components/Status.jsx";
import { Main } from "../components/Page.jsx";
import { usePageTitle } from "../hooks/usePageTitle.js";
import { useForms } from "../hooks/useForms.js";
import { cardImages } from "../lib/assets.js";
import { visuallyHidden } from "../lib/a11y.js";
import FormSearch from "./home/FormSearch.jsx";
import Templates from "./home/Templates.jsx";
import FormCard from "./home/FormCard.jsx";
import FormMenu from "./home/FormMenu.jsx";

export default function Home() {
  usePageTitle("Mis formularios");
  const { user } = useSession();
  const { forms, error, reload } = useForms();
  const { notify, confirm } = useFeedback();
  const [menu, setMenu] = useState(null); // { anchor, form }
  const [sharing, setSharing] = useState(null);

  const copyUrl = async (form) => {
    await navigator.clipboard.writeText(shareUrlFor(form.publicId));
    notify("La URL se copió en el portapapeles.");
  };

  const duplicate = async (form) => {
    if (!(await confirm("¿Quieres duplicar el formulario?", form.name))) return;
    try {
      await formsApi.duplicate(form.id);
      notify(`Se duplicó el formulario «${form.name}».`);
      reload();
    } catch (err) {
      notify(err.message, "error");
    }
  };

  return (
    <>
      <AppHeader>
        <FormSearch forms={forms} />
      </AppHeader>
      <Main>
        <Typography component="h1" sx={visuallyHidden}>
          Mis formularios
        </Typography>
        <Templates />
        <Container component="section" aria-labelledby="recientes" sx={{ flex: 1, py: 4 }}>
          <Stack direction="row" sx={{ justifyContent: "space-between", mb: 2, gap: 2, flexWrap: "wrap" }}>
            <Typography id="recientes" component="h2" sx={{ fontWeight: 500, fontSize: 16 }}>
              Formularios recientes
            </Typography>
            <Typography color="text.secondary" variant="body2">
              Archivos de {user?.name ?? user?.email}
            </Typography>
          </Stack>

          {error && <Alert severity="error">No se pudieron cargar tus formularios: {error.message}</Alert>}
          {!forms && !error && <Loading />}
          {forms?.length === 0 && (
            <Typography color="text.secondary">Aún no tienes formularios. Crea uno con las plantillas de arriba.</Typography>
          )}

          <Box
            component="ul"
            sx={{
              display: "grid",
              gap: 2,
              listStyle: "none",
              p: 0,
              m: 0,
              // minmax(0, 1fr): sin esto, un nombre largo ensancha la tarjeta y aparece scroll horizontal.
              gridTemplateColumns: {
                xs: "repeat(2, minmax(0, 1fr))",
                md: "repeat(3, minmax(0, 1fr))",
                lg: "repeat(4, minmax(0, 1fr))",
              },
            }}
          >
            {forms?.map((form, i) => (
              <li key={form.id}>
                <FormCard
                  form={form}
                  image={cardImages[i % cardImages.length]}
                  onMenu={(anchor, f) => setMenu({ anchor, form: f })}
                />
              </li>
            ))}
          </Box>
        </Container>
      </Main>

      <FormMenu
        menu={menu}
        onClose={() => setMenu(null)}
        onCopyUrl={copyUrl}
        onShare={setSharing}
        onDuplicate={duplicate}
      />
      <ShareDialog form={sharing} onClose={() => setSharing(null)} />
      <Footer />
    </>
  );
}
