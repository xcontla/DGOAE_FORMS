import { useState } from "react";
import { useNavigate } from "react-router";
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors } from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { Alert, Box, Button, Container, FormControlLabel, InputBase, Paper, Stack, Switch, Tooltip } from "@mui/material";
import SaveIcon from "@mui/icons-material/Save";
import DeleteIcon from "@mui/icons-material/Delete";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutlineOutlined";
import PublishIcon from "@mui/icons-material/Publish";
import UnpublishedIcon from "@mui/icons-material/Unpublished";
import { formsApi } from "../api/client.js";
import { useFeedback } from "../components/Feedback.jsx";
import QuestionCard from "./QuestionCard.jsx";

const newQuestion = () => ({
  id: crypto.randomUUID(),
  questionText: "",
  questionType: "radio",
  options: [{ optionText: "Opción 1" }],
  required: false,
});

const toPayload = (draft) => ({
  name: draft.name,
  description: draft.description,
  isEncrypted: draft.isEncrypted,
  questions: draft.questions,
});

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
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const setQuestions = (fn) => setDraft((d) => ({ ...d, questions: fn(d.questions) }));

  const onDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return;
    setQuestions((qs) =>
      arrayMove(
        qs,
        qs.findIndex((q) => q.id === active.id),
        qs.findIndex((q) => q.id === over.id),
      ),
    );
  };

  const addQuestion = () => {
    const q = newQuestion();
    setQuestions((qs) => [...qs, q]);
    setOpenId(q.id);
  };

  const copyQuestion = (q) => {
    const copy = { ...structuredClone(q), id: crypto.randomUUID() };
    setQuestions((qs) => {
      const i = qs.findIndex((x) => x.id === q.id);
      return [...qs.slice(0, i + 1), copy, ...qs.slice(i + 1)];
    });
    setOpenId(copy.id);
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

  const publish = () =>
    run(async () => {
      const { form: saved } = await formsApi.save(form.id, toPayload(draft));
      const { form: published } = await formsApi.setEnabled(form.id, true);
      onSaved({ ...saved, ...published });
    }, "Formulario publicado. Ya puede recibir respuestas.");

  const unpublish = async () => {
    if (!(await confirm("¿Deshabilitar el formulario?", "Dejará de recibir respuestas hasta que lo publiques de nuevo.")))
      return;
    run(async () => {
      const { form: updated } = await formsApi.setEnabled(form.id, false);
      onSaved(updated);
    }, "El formulario ya no recibe respuestas.");
  };

  const remove = async () => {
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

        <Paper sx={{ p: 3, borderTop: 8, borderColor: "primary.main", mb: 2 }}>
          <InputBase
            value={draft.name}
            onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
            placeholder="Documento Sin Título"
            fullWidth
            disabled={locked}
            sx={{ fontSize: 30, fontWeight: 500 }}
            inputProps={{ "aria-label": "Título del formulario", maxLength: 300 }}
          />
          <InputBase
            value={draft.description}
            onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))}
            placeholder="Descripción del formulario"
            fullWidth
            multiline
            disabled={locked}
            sx={{ fontSize: 14, mt: 1 }}
            inputProps={{ "aria-label": "Descripción del formulario", maxLength: 5000 }}
          />
          <FormControlLabel
            sx={{ mt: 1, ml: 0 }}
            labelPlacement="start"
            label="El formulario contiene datos sensibles (cifrar respuestas)"
            disabled={locked}
            control={
              <Switch
                checked={draft.isEncrypted}
                onChange={(e) => setDraft((d) => ({ ...d, isEncrypted: e.target.checked }))}
              />
            }
          />
        </Paper>

        <Stack direction="row" spacing={2} sx={{ alignItems: "flex-start" }}>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
              <SortableContext items={draft.questions.map((q) => q.id)} strategy={verticalListSortingStrategy}>
                <Stack spacing={2}>
                  {draft.questions.map((q, i) => (
                    <QuestionCard
                      key={q.id}
                      question={q}
                      index={i}
                      open={openId === q.id && !locked}
                      disabled={locked}
                      canDelete={draft.questions.length > 1}
                      onOpen={() => setOpenId(q.id)}
                      onChange={(updated) => setQuestions((qs) => qs.map((x) => (x.id === q.id ? updated : x)))}
                      onCopy={() => copyQuestion(q)}
                      onDelete={() => setQuestions((qs) => qs.filter((x) => x.id !== q.id))}
                    />
                  ))}
                </Stack>
              </SortableContext>
            </DndContext>
          </Box>
          {!locked && (
            <Paper sx={{ position: "sticky", top: 96 }}>
              <Tooltip title="Agrega nueva pregunta" placement="left">
                <Button onClick={addQuestion} sx={{ minWidth: 0, p: 1 }} aria-label="Agrega nueva pregunta">
                  <AddCircleOutlineIcon />
                </Button>
              </Tooltip>
            </Paper>
          )}
        </Stack>

        <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ justifyContent: "space-between", mt: 4 }}>
          <Button variant="contained" size="large" startIcon={<SaveIcon />} onClick={save} disabled={busy || locked}>
            Guardar formulario
          </Button>
          {locked ? (
            <Button variant="outlined" startIcon={<UnpublishedIcon />} onClick={unpublish} disabled={busy}>
              Deshabilitar formulario
            </Button>
          ) : (
            <Button variant="outlined" color="secondary" startIcon={<PublishIcon />} onClick={publish} disabled={busy}>
              Guardar y publicar
            </Button>
          )}
          <Tooltip title={responseCount > 0 ? "No se puede borrar un formulario con respuestas" : ""}>
            <span>
              <Button
                variant="contained"
                color="error"
                startIcon={<DeleteIcon />}
                onClick={remove}
                disabled={busy || locked || responseCount > 0}
              >
                Borrar Formulario
              </Button>
            </span>
          </Tooltip>
        </Stack>
      </Container>
    </Box>
  );
}
