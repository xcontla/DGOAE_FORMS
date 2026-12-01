/**
 * Verifica un token de reCAPTCHA v2 contra Google desde el servidor.
 * El secreto nunca sale del backend.
 */
export function recaptchaVerifier(secret) {
  return async function verifyCaptcha(token, remoteip) {
    if (!token) return false;
    const body = new URLSearchParams({ secret, response: token });
    if (remoteip) body.set("remoteip", remoteip);

    const res = await fetch("https://www.google.com/recaptcha/api/siteverify", {
      method: "POST",
      body,
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return false;
    const data = await res.json();
    return data.success === true;
  };
}
