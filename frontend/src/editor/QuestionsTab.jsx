import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { Alert, Box, Container, Stack } from "@mui/material";
import { formsApi } from "../api/client.js";
import { useFeedback } from "../components/Feedback.jsx";
import FormDetailsCard from "./FormDetailsCard.jsx";
import ItemList from "./ItemList.jsx";
import { AddToolbar, FormActions } from "./EditorActions.jsx";
import { describeItems, insertAfter, missingAlt, newQuestion, newSection, toPayload } from "./items.js";

export default function QuestionsTab({ form, responseCount, onSaved }) {
  const navigate = useNavigate();
  const { notify, confirm } = useFeedback();
  const [draft, setDraft] = useState(() => ({
    name: form.name,
    description: form.description,
    isEncrypted: form.isEncrypted,
    questions: form.questions.map((q) => (q.id ? q : { ...q, id: crypto.randomUUID() })),
  }));
  const [openId, setOpenId] = useState(draft.questions[0]?.id ?? null);
  const [busy, setBusy] = useState(false);

  const locked = form.enabled; // publicado: no se puede editar
  const setItems = (fn) => setDraft((d) => ({ ...d, questions: fn(d.questions) }));
  const info = useMemo(() => describeItems(draft.questions), [draft.questions]);

  const add = (item) => {
    setItems((qs) => insertAfter(qs, openId, item));
    setOpenId(item.id);
  };
  const copy = (q) => {
    const item = { ...structuredClone(q), id: crypto.randomUUID() };
    setItems((qs) => insertAfter(qs, q.id, item));
    setOpenId(item.id);
  };
  // Al borrar, se abre el elemento anterior para que el foco no se pierda.
  const remove = (id) => {
    const i = draft.questions.findIndex((x) => x.id === id);
    setItems((qs) => qs.filter((x) => x.id !== id));
    setOpenId(draft.questions[i - 1]?.id ?? draft.questions[i + 1]?.id ?? null);
  };

  async function run(action, successMessage) {
    setBusy(true);
    try {
      const result = await action();
      if (successMessage) notify(successMessage);
      return result;
    } catch (err) {
      notify(err.message, "error");
    } finally {
      setBusy(false);
    }
  }

  const save = () =>
    run(async () => {
      const { form: saved } = await formsApi.save(form.id, toPayload(draft));
      onSaved(saved);
      navigate(`/saveform/${form.id}`);
    });

  const publish = () => {
    const bad = missingAlt(draft.questions);
    if (bad) {
      setOpenId(bad.id);
      notify("Antes de publicar, escribe el texto alternativo de todas las imágenes.", "error");
      return;
    }
    return run(async () => {
      const { form: saved } = await formsApi.save(form.id, toPayload(draft));
      const { form: published } = await formsApi.setEnabled(form.id, true);
      onSaved({ ...saved, ...published });
    }, "Formulario publicado. Ya puede recibir respuestas.");
  };

  const unpublish = async () => {
    if (!(await confirm("¿Deshabilitar el formulario?", "Dejará de recibir respuestas hasta que lo publiques de nuevo.")))
      return;
    run(async () => {
      const { form: updated } = await formsApi.setEnabled(form.id, false);
      onSaved(updated);
    }, "El formulario ya no recibe respuestas.");
  };

  const removeForm = async () => {
    const ok = await confirm("¿Quieres borrar el formulario?", "Esta acción no se puede deshacer.", {
      confirmText: "Borrar",
      danger: true,
    });
    if (!ok) return;
    run(async () => {
      await formsApi.remove(form.id);
      navigate("/", { replace: true });
    }, "Formulario borrado.");
  };

  return (
    <Box sx={{ bgcolor: "background.default", flex: 1, py: 3 }}>
      <Container maxWidth="md">
        {locked && (
          <Alert severity="info" sx={{ mb: 2 }}>
            El formulario está publicado. Para editarlo, primero deshabilítalo.
          </Alert>
        )}
        <FormDetailsCard draft={draft} setDraft={setDraft} disabled={locked} />
        <Stack direction="row" spacing={2} sx={{ alignItems: "flex-start" }}>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <ItemList
              items={draft.questions}
              setItems={setItems}
              info={info}
              formId={form.id}
              openId={openId}
              locked={locked}
              setOpenId={setOpenId}
              onCopy={copy}
              onRemove={remove}
            />
          </Box>
          {!locked && <AddToolbar onAddQuestion={() => add(newQuestion())} onAddSection={() => add(newSection())} />}
        </Stack>
        <FormActions
          busy={busy}
          locked={locked}
          responseCount={responseCount}
          onSave={save}
          onPublish={publish}
          onUnpublish={unpublish}
          onRemove={removeForm}
        />
      </Container>
    </Box>
  );
}
