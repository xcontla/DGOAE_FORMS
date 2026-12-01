import { isSection } from "../lib/formLogic.js";

export const newQuestion = () => ({
  id: crypto.randomUUID(),
  questionText: "",
  questionType: "radio",
  options: [{ optionText: "Opción 1" }],
  required: false,
});

export const newSection = () => ({
  id: crypto.randomUUID(),
  questionText: "",
  description: "",
  questionType: "section",
  options: [],
  required: false,
});

/** Inserta `item` después del elemento con id `afterId` (o al final). */
export function insertAfter(items, afterId, item) {
  const i = items.findIndex((x) => x.id === afterId);
  return i === -1 ? [...items, item] : [...items.slice(0, i + 1), item, ...items.slice(i + 1)];
}

/** Primera pregunta con una imagen sin texto alternativo, si la hay. */
export const missingAlt = (questions) =>
  questions.find(
    (q) => (q.image && !q.image.alt?.trim()) || (q.options ?? []).some((o) => o.image && !o.image.alt?.trim()),
  );

/** Numeración de preguntas y secciones, y las secciones posteriores a cada elemento. */
export function describeItems(items) {
  const startsWithSection = isSection(items[0]);
  const total = items.filter(isSection).length + (startsWithSection ? 0 : 1);
  const labels = {};
  const numbers = {};
  let sectionNumber = startsWithSection ? 0 : 1;
  let questionNumber = 0;
  for (const item of items) {
    if (isSection(item)) labels[item.id] = `Sección ${++sectionNumber}`;
    else numbers[item.id] = ++questionNumber;
  }
  const sections = items
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => isSection(item))
    .map(({ item, index }) => ({
      id: item.id,
      index,
      label: `${labels[item.id]}${item.questionText ? `: ${item.questionText}` : ""}`,
    }));
  const laterThan = (index) => sections.filter((s) => s.index > index);
  /** Nombre para anunciar un elemento: "la pregunta 3" o "la sección 2". */
  const nameOf = (id) => (labels[id] ? `la ${labels[id].toLowerCase()}` : `la pregunta ${numbers[id]}`);
  return { labels, numbers, total, laterThan, nameOf, questionCount: questionNumber };
}

export const toPayload = (draft) => ({
  name: draft.name,
  description: draft.description,
  isEncrypted: draft.isEncrypted,
  questions: draft.questions,
});
