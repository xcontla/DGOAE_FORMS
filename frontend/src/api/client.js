export const API_URL = import.meta.env.VITE_API_URL ?? "/apiforms";

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

/**
 * Llama a la API con la cookie de sesión. El encabezado X-Requested-With es
 * obligatorio en el backend para las peticiones que modifican datos (CSRF).
 */
export async function api(path, { method = "GET", body, signal } = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    method,
    signal,
    credentials: "include",
    headers: {
      "X-Requested-With": "dgoae-forms",
      ...(body !== undefined && { "Content-Type": "application/json" }),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, data?.error ?? `Error ${res.status}`);
  return data;
}

/** Descarga un archivo de la API (p. ej. el Excel de respuestas). */
export async function download(path, filename) {
  const res = await fetch(`${API_URL}${path}`, { credentials: "include" });
  if (!res.ok) throw new ApiError(res.status, "No se pudo descargar el archivo");
  const url = URL.createObjectURL(await res.blob());
  const a = Object.assign(document.createElement("a"), { href: url, download: filename });
  a.click();
  URL.revokeObjectURL(url);
}

export const formsApi = {
  list: () => api("/forms"),
  get: (id) => api(`/forms/${id}`),
  save: (id, form) => api(`/forms/${id}`, { method: "PUT", body: form }),
  remove: (id) => api(`/forms/${id}`, { method: "DELETE" }),
  duplicate: (id) => api(`/forms/${id}/duplicate`, { method: "POST" }),
  setEnabled: (id, enabled) => api(`/forms/${id}/status`, { method: "PATCH", body: { enabled } }),
  responses: (id) => api(`/forms/${id}/responses`),
  downloadExcel: (id, name) => download(`/forms/${id}/responses.xlsx`, `${name || "respuestas"}.xlsx`),
  uploadImage: async (id, file) => {
    const res = await fetch(`${API_URL}/forms/${id}/images`, {
      method: "POST",
      credentials: "include",
      headers: { "X-Requested-With": "dgoae-forms", "Content-Type": file.type || "application/octet-stream" },
      body: file,
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new ApiError(res.status, data?.error ?? "No se pudo subir la imagen");
    return data.image;
  },
};

/** URL pública de una imagen de pregunta u opción. */
export const imageUrl = (imageId) => `${API_URL}/public/images/${imageId}`;

export const publicApi = {
  getForm: (publicId) => api(`/public/forms/${publicId}`),
  submit: (publicId, answers, captchaToken) =>
    api(`/public/forms/${publicId}/responses`, {
      method: "POST",
      body: captchaToken ? { answers, captchaToken } : { answers },
    }),
};

export const authApi = {
  createSession: (idToken) => api("/auth/session", { method: "POST", body: { idToken } }),
  me: () => api("/auth/me"),
  logout: () => api("/auth/logout", { method: "POST" }),
};

/** Solo administradores (ADMIN_EMAILS en el backend). */
export const adminApi = {
  allowedEmails: () => api("/admin/allowed-emails"),
  allow: (email, note) => api("/admin/allowed-emails", { method: "POST", body: { email, note } }),
  revoke: (email) => api(`/admin/allowed-emails/${encodeURIComponent(email)}`, { method: "DELETE" }),
};
