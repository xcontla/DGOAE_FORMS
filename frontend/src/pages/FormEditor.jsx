import { useCallback, useEffect, useState } from "react";
import { Link as RouterLink, useParams } from "react-router";
import { Box, IconButton, Paper, Tab, Tabs, Tooltip } from "@mui/material";
import VisibilityIcon from "@mui/icons-material/VisibilityOutlined";
import ShareIcon from "@mui/icons-material/Share";
import { formsApi } from "../api/client.js";
import AppHeader from "../components/AppHeader.jsx";
import Footer from "../components/Footer.jsx";
import ShareDialog from "../components/ShareDialog.jsx";
import { Loading, Message } from "../components/Status.jsx";
import QuestionsTab from "../editor/QuestionsTab.jsx";
import ResponsesTab from "../editor/ResponsesTab.jsx";
import SummaryTab from "../editor/SummaryTab.jsx";
import { Main } from "../components/Page.jsx";
import { usePageTitle } from "../hooks/usePageTitle.js";

const TAB_NAMES = ["Editar", "Respuestas", "Resumen"];

export default function FormEditor() {
  const { id } = useParams();
  const [form, setForm] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [responses, setResponses] = useState({ data: null, error: null });
  const [tab, setTab] = useState(0);
  const [sharing, setSharing] = useState(false);
  usePageTitle(form ? `${TAB_NAMES[tab]}: ${form.name}` : "Editor");

  useEffect(() => {
    formsApi
      .get(id)
      .then(({ form }) => setForm(form))
      .catch(setLoadError);
  }, [id]);

  const loadResponses = useCallback(() => {
    formsApi
      .responses(id)
      .then((data) => setResponses({ data, error: null }))
      .catch((error) => setResponses({ data: null, error }));
  }, [id]);

  // Al abrir el editor (para saber si tiene respuestas) y al cambiar a las pestañas de respuestas.
  useEffect(() => {
    loadResponses();
  }, [loadResponses, tab]);

  if (loadError) {
    const title = loadError.status === 403 ? "Este formulario no es tuyo" : "Formulario no encontrado";
    return (
      <>
        <AppHeader />
        <Main sx={{ px: 2 }}>
          <Message title={title} />
        </Main>
        <Footer />
      </>
    );
  }

  const actions = form && (
    <>
      <Tooltip title="Ver como usuario">
        <IconButton component={RouterLink} to={`/viewresponse/${id}`}>
          <VisibilityIcon />
        </IconButton>
      </Tooltip>
      <Tooltip title="Compartir">
        <IconButton onClick={() => setSharing(true)}>
          <ShareIcon />
        </IconButton>
      </Tooltip>
    </>
  );

  return (
    <>
      <AppHeader actions={actions} />
      {!form ? (
        <Loading />
      ) : (
        <Main>
          <Paper square sx={{ borderBottom: 1, borderColor: "divider" }}>
            <Tabs value={tab} onChange={(_, v) => setTab(v)} centered textColor="primary" indicatorColor="primary">
              <Tab label="Edita Preguntas" />
              <Tab label={`Respuestas${responses.data ? ` (${responses.data.submissions.length})` : ""}`} />
              <Tab label="Resumen de respuestas" />
            </Tabs>
          </Paper>
          {/* El editor se mantiene montado para no perder cambios sin guardar al cambiar de pestaña. */}
          <Box sx={{ display: tab === 0 ? "flex" : "none", flex: 1, flexDirection: "column" }}>
            <QuestionsTab
              form={form}
              responseCount={responses.data?.submissions.length ?? 0}
              onSaved={(saved) => setForm((f) => ({ ...f, ...saved }))}
            />
          </Box>
          {tab === 1 && <ResponsesTab data={responses.data} error={responses.error} />}
          {tab === 2 && <SummaryTab data={responses.data} error={responses.error} />}
          <ShareDialog form={sharing ? form : null} onClose={() => setSharing(false)} />
        </Main>
      )}
      <Footer />
    </>
  );
}
