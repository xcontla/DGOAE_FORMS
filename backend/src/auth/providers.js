import { createRemoteJWKSet, jwtVerify } from "jose";

/**
 * Proveedor de identidad actual: Auth0.
 *
 * El frontend inicia sesión con Auth0 y envía el ID token al backend, que lo
 * verifica (firma, emisor, audiencia y vigencia) y crea su propia sesión.
 * Para cambiar de proveedor (p. ej. un autenticador propio por código al
 * correo institucional) basta con otra función que devuelva el mismo perfil.
 *
 * @returns {(idToken: string) => Promise<{ email: string, emailVerified: boolean, name?: string, picture?: string }>}
 */
export function auth0Verifier({ domain, clientId }) {
  const issuer = `https://${domain}/`;
  const jwks = createRemoteJWKSet(new URL(`${issuer}.well-known/jwks.json`));

  return async function verifyIdToken(idToken) {
    const { payload } = await jwtVerify(idToken, jwks, { issuer, audience: clientId });
    return {
      email: String(payload.email ?? "").toLowerCase(),
      emailVerified: payload.email_verified === true,
      name: payload.name,
      picture: payload.picture,
    };
  };
}
