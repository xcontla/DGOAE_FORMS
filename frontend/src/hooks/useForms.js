import { useCallback, useEffect, useState } from "react";
import { formsApi } from "../api/client.js";

/** Lista de formularios del usuario en sesión. */
export function useForms() {
  const [forms, setForms] = useState(null);
  const [error, setError] = useState(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let cancelled = false;
    formsApi
      .list()
      .then(({ forms }) => {
        if (cancelled) return;
        setForms(forms);
        setError(null);
      })
      .catch((err) => !cancelled && setError(err));
    return () => {
      cancelled = true;
    };
  }, [version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);

  return { forms, error, reload };
}
