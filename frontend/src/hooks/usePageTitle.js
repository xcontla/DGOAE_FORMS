import { useEffect } from "react";

/** Título de la pestaña del navegador; lo anuncian los lectores de pantalla al cambiar de página. */
export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · DGOAE Formularios` : "DGOAE Formularios";
  }, [title]);
}
