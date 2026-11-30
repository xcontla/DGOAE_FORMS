import Form from "../models/Form.js";
import Image from "../models/Image.js";

export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
export const MAX_IMAGES_PER_USER = 500;

// Solo formatos de mapa de bits: un SVG podría llevar código.
const SIGNATURES = [
  { type: "image/png", test: (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
  { type: "image/jpeg", test: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { type: "image/gif", test: (b) => ["GIF87a", "GIF89a"].includes(b.subarray(0, 6).toString("latin1")) },
  {
    type: "image/webp",
    test: (b) => b.subarray(0, 4).toString("latin1") === "RIFF" && b.subarray(8, 12).toString("latin1") === "WEBP",
  },
];

/** Tipo real de la imagen según sus primeros bytes, o null si no se acepta. */
export function detectImageType(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return null;
  return SIGNATURES.find((s) => s.test(buffer))?.type ?? null;
}

/** Ids de imagen que usa una lista de preguntas. */
export function imageIds(questions) {
  const ids = new Set();
  for (const q of questions ?? []) {
    if (q.image?.id) ids.add(q.image.id);
    for (const o of q.options ?? []) if (o.image?.id) ids.add(o.image.id);
  }
  return ids;
}

/**
 * Borra las imágenes del usuario que ya no usa ninguno de sus formularios.
 * Respeta las del último día: pueden estar en un editor abierto sin guardar.
 */
export async function pruneImages(owner) {
  const forms = await Form.find({ email: owner }, { questions: 1 }).lean();
  const used = new Set(forms.flatMap((f) => [...imageIds(f.questions)]));
  const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  await Image.deleteMany({ owner, _id: { $nin: [...used] }, createdAt: { $lt: dayAgo } });
}
