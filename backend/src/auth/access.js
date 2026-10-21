import AllowedEmail from "../models/AllowedEmail.js";

/** ¿El correo pertenece a un dominio institucional (incluye subdominios)? */
export function isInstitutionalEmail(email, domains) {
  const domain = String(email).toLowerCase().split("@")[1];
  if (!domain) return false;
  return domains.some((d) => domain === d || domain.endsWith(`.${d}`));
}

/** Entra quien tenga correo institucional o esté en la lista de permitidos. */
export async function isEmailAllowed(email, domains) {
  if (isInstitutionalEmail(email, domains)) return true;
  return (await AllowedEmail.exists({ email: String(email).toLowerCase() })) !== null;
}
