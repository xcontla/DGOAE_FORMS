import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "dgoae_session";

/** Sesión propia del backend: JWT HS256 dentro de una cookie httpOnly. */
export function sessionManager({ secret, hours, secure }) {
  const key = new TextEncoder().encode(secret);
  const maxAge = hours * 60 * 60 * 1000;

  const cookieOptions = {
    httpOnly: true,
    secure,
    sameSite: "lax",
    path: "/",
  };

  return {
    async issue(res, user) {
      const token = await new SignJWT({ name: user.name, picture: user.picture })
        .setProtectedHeader({ alg: "HS256" })
        .setSubject(user.email)
        .setIssuedAt()
        .setExpirationTime(`${hours}h`)
        .sign(key);
      res.cookie(SESSION_COOKIE, token, { ...cookieOptions, maxAge });
    },

    async read(req) {
      const token = req.cookies?.[SESSION_COOKIE];
      if (!token) return null;
      try {
        const { payload } = await jwtVerify(token, key, { algorithms: ["HS256"] });
        return { email: payload.sub, name: payload.name, picture: payload.picture };
      } catch {
        return null;
      }
    },

    clear(res) {
      res.clearCookie(SESSION_COOKIE, cookieOptions);
    },
  };
}
