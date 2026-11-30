import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors } from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { Stack } from "@mui/material";
import { isSection } from "../lib/formLogic.js";
import QuestionCard from "./QuestionCard.jsx";
import SectionCard, { AfterSection } from "./SectionCard.jsx";

const SCREEN_READER_INSTRUCTIONS = {
  draggable:
    "Para mover este elemento, presiona Espacio o Enter. Usa las flechas arriba y abajo para cambiarlo de lugar, " +
    "y presiona Espacio o Enter para soltarlo, o Escape para cancelar.",
};

const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);

/** Mensajes en español que dnd-kit lee al reordenar con el teclado. */
function announcements(items, info) {
  const position = (id) => items.findIndex((x) => x.id === id) + 1;
  const total = items.length;
  return {
    onDragStart: ({ active }) => `Tomaste ${info.nameOf(active.id)}.`,
    onDragOver: ({ active, over }) =>
      over ? `${capitalize(info.nameOf(active.id))} está en la posición ${position(over.id)} de ${total}.` : undefined,
    onDragEnd: ({ active, over }) =>
      over ? `Soltaste ${info.nameOf(active.id)} en la posición ${position(over.id)} de ${total}.` : `Soltaste ${info.nameOf(active.id)}.`,
    onDragCancel: ({ active }) => `Se canceló el movimiento de ${info.nameOf(active.id)}.`,
  };
}

/**
 * Preguntas y secciones en orden, reordenables con ratón o teclado. Al final
 * de cada sección se elige qué sigue al terminarla.
 */
export default function ItemList({ items, setItems, info, formId, openId, locked, setOpenId, onCopy, onRemove }) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const updateItem = (updated) => setItems((qs) => qs.map((x) => (x.id === updated.id ? updated : x)));
  const onDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return;
    setItems((qs) => arrayMove(qs, qs.findIndex((q) => q.id === active.id), qs.findIndex((q) => q.id === over.id)));
  };

  const nodes = [];
  let currentSection = null;
  const closeSection = (key) => {
    if (!currentSection) return;
    nodes.push(
      <AfterSection
        key={key}
        section={currentSection}
        label={info.labels[currentSection.id]}
        laterSections={info.laterThan(items.indexOf(currentSection))}
        disabled={locked}
        onChange={updateItem}
      />,
    );
  };

  items.forEach((q, i) => {
    const common = { key: q.id, disabled: locked, open: openId === q.id && !locked, onOpen: () => setOpenId(q.id), onChange: updateItem };
    if (isSection(q)) {
      closeSection(`after-${q.id}`);
      currentSection = q;
      nodes.push(<SectionCard {...common} section={q} label={info.labels[q.id]} total={info.total} onDelete={() => onRemove(q.id)} />);
      return;
    }
    nodes.push(
      <QuestionCard
        {...common}
        question={q}
        number={info.numbers[q.id]}
        formId={formId}
        sections={info.laterThan(i)}
        canDelete={info.questionCount > 1}
        onCopy={() => onCopy(q)}
        onDelete={() => onRemove(q.id)}
      />,
    );
  });
  closeSection("after-end");

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={onDragEnd}
      accessibility={{ announcements: announcements(items, info), screenReaderInstructions: SCREEN_READER_INSTRUCTIONS }}
    >
      <SortableContext items={items.map((q) => q.id)} strategy={verticalListSortingStrategy}>
        <Stack spacing={2}>{nodes}</Stack>
      </SortableContext>
    </DndContext>
  );
}
