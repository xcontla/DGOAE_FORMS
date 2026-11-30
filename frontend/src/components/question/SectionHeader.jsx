import { Paper, Typography } from "@mui/material";

/** Encabezado de una sección (página). Recibe el foco al cambiar de página. */
export default function SectionHeader({ section, headingRef }) {
  return (
    <Paper sx={{ p: { xs: 2, sm: 3 }, borderTop: 6, borderColor: "secondary.main" }}>
      <Typography ref={headingRef} tabIndex={-1} variant="h5" component="h2" sx={{ fontWeight: 600, outline: "none" }}>
        {section.questionText || "Sección sin título"}
      </Typography>
      {section.description && (
        <Typography sx={{ mt: 1, whiteSpace: "pre-line" }} color="text.secondary">
          {section.description}
        </Typography>
      )}
    </Paper>
  );
}
