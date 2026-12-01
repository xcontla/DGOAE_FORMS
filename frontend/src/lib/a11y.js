/**
 * Oculta un elemento a la vista pero lo deja disponible para lectores de
 * pantalla. Usa píxeles explícitos: en `sx` de MUI, `width: 1` significa 100%.
 */
export const visuallyHidden = {
  position: "absolute",
  width: "1px",
  height: "1px",
  margin: "-1px",
  padding: 0,
  border: 0,
  overflow: "hidden",
  clip: "rect(0 0 0 0)",
  whiteSpace: "nowrap",
};

/** Respeta la preferencia del sistema de reducir el movimiento. */
export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** Id del contenido principal; el enlace "Saltar al contenido" lleva aquí. */
export const MAIN_ID = "contenido";
