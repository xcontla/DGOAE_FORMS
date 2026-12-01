import { API_URL } from "../api/client.js";

/**
 * Inicio de sesión de prueba, sin Auth0. Solo existe con `npm run dev` y
 * VITE_DEV_LOGIN=true, junto con el sandbox del backend (`npm run sandbox`).
 * En el build de producción import.meta.env.DEV es false y todo esto se elimina.
 */
export const DEV_LOGIN = import.meta.env.DEV && import.meta.env.VITE_DEV_LOGIN === "true";

export const TEST_USERS = [
  { email: "demo@unam.mx", description: "Administrador, con formularios de ejemplo" },
  { email: "profesor@unam.mx", description: "Cuenta vacía" },
  { email: "alumno@comunidad.unam.mx", description: "Cuenta vacía" },
  { email: "externo@gmail.com", description: "Externo: entra solo si un administrador lo agrega" },
];

export const devLoginUrl = (email) => `${API_URL}/dev/login?email=${encodeURIComponent(email.trim())}`;
