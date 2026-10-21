import { createContext, use, useCallback, useMemo, useRef, useState } from "react";
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Snackbar } from "@mui/material";

const FeedbackContext = createContext(null);

/** Avisos (Snackbar) y confirmaciones (Dialog) en lugar de alert/confirm del navegador. */
export function FeedbackProvider({ children }) {
  const [toast, setToast] = useState(null);
  const [dialog, setDialog] = useState(null);
  const resolver = useRef(null);

  const notify = useCallback((message, severity = "success") => setToast({ message, severity, key: Date.now() }), []);

  const confirm = useCallback(
    (title, message, { confirmText = "Aceptar", danger = false } = {}) =>
      new Promise((resolve) => {
        resolver.current = resolve;
        setDialog({ title, message, confirmText, danger });
      }),
    [],
  );

  const close = (result) => {
    resolver.current?.(result);
    resolver.current = null;
    setDialog(null);
  };

  const value = useMemo(() => ({ notify, confirm }), [notify, confirm]);

  return (
    <FeedbackContext value={value}>
      {children}
      <Snackbar
        key={toast?.key}
        open={Boolean(toast)}
        autoHideDuration={5000}
        onClose={() => setToast(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        {toast ? (
          <Alert severity={toast.severity} variant="filled" onClose={() => setToast(null)}>
            {toast.message}
          </Alert>
        ) : undefined}
      </Snackbar>
      <Dialog open={Boolean(dialog)} onClose={() => close(false)} maxWidth="xs" fullWidth>
        <DialogTitle>{dialog?.title}</DialogTitle>
        {dialog?.message && (
          <DialogContent>
            <DialogContentText>{dialog.message}</DialogContentText>
          </DialogContent>
        )}
        <DialogActions>
          <Button onClick={() => close(false)}>Cancelar</Button>
          <Button variant="contained" color={dialog?.danger ? "error" : "primary"} onClick={() => close(true)} autoFocus>
            {dialog?.confirmText}
          </Button>
        </DialogActions>
      </Dialog>
    </FeedbackContext>
  );
}

export function useFeedback() {
  const ctx = use(FeedbackContext);
  if (!ctx) throw new Error("useFeedback debe usarse dentro de <FeedbackProvider>");
  return ctx;
}
