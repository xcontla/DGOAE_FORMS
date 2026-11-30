import { randomUUID } from "node:crypto";
import { z } from "zod";

import { QUESTION_TYPES } from "./logic.js";

export { QUESTION_TYPES };
export const MAX_QUESTIONS = 200;
export const MAX_OPTIONS = 50;
export const MAX_ROWS = 30;
export const MAX_TEXT_ANSWER = 10_000;

const imageRefSchema = z.object({
  id: z.string().regex(/^[A-Za-z0-9-]{1,64}$/),
  alt: z.string().trim().max(500).default(""),
});

// Destino de un salto: "next", "submit" o el id de una sección.
const goToSchema = z.string().trim().max(64).optional();

const optionSchema = z.object({
  optionText: z.string().trim().max(500).default(""),
  image: imageRefSchema.optional(),
  goTo: goToSchema,
});

export const questionSchema = z.object({
  id: z.string().trim().max(64).optional(),
  questionText: z.string().trim().max(2000).default(""),
  questionType: z.enum(QUESTION_TYPES).default("radio"),
  description: z.string().trim().max(5000).optional(),
  image: imageRefSchema.optional(),
  options: z.array(optionSchema).max(MAX_OPTIONS).default([]),
  required: z.boolean().default(false),
  allowOther: z.boolean().optional(),
  branching: z.boolean().optional(),
  goTo: goToSchema,
  scaleMin: z.coerce.number().int().min(0).max(1).optional(),
  scaleMax: z.coerce.number().int().min(2).max(10).optional(),
  minLabel: z.string().trim().max(100).optional(),
  maxLabel: z.string().trim().max(100).optional(),
  rows: z.array(z.object({ text: z.string().trim().max(500).default("") })).max(MAX_ROWS).optional(),
  // Estado del editor y campos de cuestionario que el frontend conserva.
  open: z.boolean().optional(),
  answer: z.boolean().optional(),
  answerkey: z.string().max(500).optional(),
  points: z.coerce.number().min(0).max(1000).optional(),
});

export const formInputSchema = z.object({
  name: z.string().trim().max(300).default("Formulario sin título"),
  description: z.string().trim().max(5000).default(""),
  isEncrypted: z.boolean().default(true),
  questions: z.array(questionSchema).max(MAX_QUESTIONS).default([]),
});

export const submissionInputSchema = z.object({
  answers: z.record(
    z.string(),
    z.union([z.string(), z.array(z.string()), z.record(z.string().max(500), z.string().max(500))]),
  ),
  captchaToken: z.string().max(4000).nullish(),
});

/** Asigna un id estable a las preguntas que aún no lo tienen. */
export function withQuestionIds(questions) {
  return questions.map((q) => (q.id ? q : { ...q, id: randomUUID() }));
}

/** Convierte un error de Zod en un mensaje legible. */
export function describeZodError(error) {
  return error.issues.map((i) => `${i.path.join(".") || "body"}: ${i.message}`).join("; ");
}
