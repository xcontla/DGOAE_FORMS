import { createContext, use, useCallback, useEffect, useMemo, useState } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { authApi } from "../api/client.js";
import { DEV_LOGIN } from "./devLogin.js";

const SessionContext = createContext(null);

/**
 * Une Auth0 (proveedor de identidad) con la sesión propia del backend.
 * Tras iniciar sesión en Auth0, el ID token se cambia por una cookie del
 * backend; a partir de ahí la app solo usa esa sesión.
 */
export function SessionProvider({ children }) {
  const { isAuthenticated, isLoading: auth0Loading, getIdTokenClaims, loginWithRedirect, logout: auth0Logout } =
    useAuth0();
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState("loading"); // loading | ready
  const [error, setError] = useState(null);

  useEffect(() => {
    if (auth0Loading) return;
    let cancelled = false;

    async function sync() {
      try {
        const { user } = await authApi.me();
        if (!cancelled) setUser(user);
      } catch {
        if (!isAuthenticated) {
          if (!cancelled) setUser(null);
          return;
        }
        try {
          const claims = await getIdTokenClaims();
          const { user } = await authApi.createSession(claims.__raw);
          if (!cancelled) setUser(user);
        } catch (err) {
          if (!cancelled) {
            setError(err.message);
            setUser(null);
          }
        }
      } finally {
        if (!cancelled) setStatus("ready");
      }
    }
    sync();
    return () => {
      cancelled = true;
    };
  }, [auth0Loading, isAuthenticated, getIdTokenClaims]);

  const login = useCallback(() => {
    setError(null);
    // Ruta actual sin el prefijo /dgoaeforms, para volver a ella al terminar.
    const base = import.meta.env.BASE_URL.replace(/\/$/, "");
    const returnTo = window.location.pathname.slice(base.length) || "/";
    return loginWithRedirect({ appState: { returnTo } });
  }, [loginWithRedirect]);

  const logout = useCallback(async () => {
    await authApi.logout().catch(() => {});
    setUser(null);
    // En el entorno de prueba no hay Auth0 al cual avisar.
    if (DEV_LOGIN) return window.location.assign(import.meta.env.BASE_URL);
    auth0Logout({ logoutParams: { returnTo: window.location.origin + import.meta.env.BASE_URL } });
  }, [auth0Logout]);

  const value = useMemo(
    () => ({ user, loading: status === "loading", error, login, logout }),
    [user, status, error, login, logout],
  );

  return <SessionContext value={value}>{children}</SessionContext>;
}

export function useSession() {
  const ctx = use(SessionContext);
  if (!ctx) throw new Error("useSession debe usarse dentro de <SessionProvider>");
  return ctx;
}
