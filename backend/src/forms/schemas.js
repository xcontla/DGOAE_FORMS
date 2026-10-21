import { randomUUID } from "node:crypto";
import { z } from "zod";

export const QUESTION_TYPES = ["text", "radio", "checkbox"];
export const MAX_QUESTIONS = 200;
export const MAX_OPTIONS = 20;
export const MAX_TEXT_ANSWER = 10_000;

const optionSchema = z.object({
  optionText: z.string().trim().max(500).default(""),
});

export const questionSchema = z.object({
  id: z.string().trim().max(64).optional(),
  questionText: z.string().trim().max(2000).default(""),
  questionType: z.enum(QUESTION_TYPES).default("radio"),
  options: z.array(optionSchema).max(MAX_OPTIONS).default([]),
  required: z.boolean().default(false),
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
  answers: z.record(z.string(), z.union([z.string(), z.array(z.string())])),
  captchaToken: z.string().max(4000).optional(),
});

/** Asigna un id estable a las preguntas que aún no lo tienen. */
export function withQuestionIds(questions) {
  return questions.map((q) => (q.id ? q : { ...q, id: randomUUID() }));
}

/** Convierte un error de Zod en un mensaje legible. */
export function describeZodError(error) {
  return error.issues.map((i) => `${i.path.join(".") || "body"}: ${i.message}`).join("; ");
}
