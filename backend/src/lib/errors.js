export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export const badRequest = (msg = "Solicitud inválida") => new HttpError(400, msg);
export const unauthorized = (msg = "Inicia sesión para continuar") => new HttpError(401, msg);
export const forbidden = (msg = "No tienes permiso para esta acción") => new HttpError(403, msg);
export const notFound = (msg = "No encontrado") => new HttpError(404, msg);
