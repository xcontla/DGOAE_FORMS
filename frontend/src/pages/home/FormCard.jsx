import { useNavigate } from "react-router";
import { Box, Card, CardActionArea, CardContent, CardMedia, Chip, IconButton, Stack, Typography } from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";

const dateFormat = new Intl.DateTimeFormat("es-MX", { dateStyle: "medium" });

/** Tarjeta de un formulario: abrirlo, ver su estado y abrir su menú. */
export default function FormCard({ form, image, onMenu }) {
  const navigate = useNavigate();
  const name = form.name || "Sin título";
  const responses = `${form.responseCount} respuesta${form.responseCount === 1 ? "" : "s"}`;
  return (
    <Card component="article" variant="outlined" sx={{ "&:hover": { borderColor: "secondary.main" } }}>
      <CardActionArea onClick={() => navigate(`/form/${form.id}`)} aria-label={`Abrir ${name}`}>
        <CardMedia component="img" image={image} alt="" sx={{ height: 140, objectFit: "contain", bgcolor: "#f8f8fb" }} />
      </CardActionArea>
      <CardContent sx={{ pb: "12px !important" }}>
        <Stack direction="row" sx={{ alignItems: "flex-start" }}>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography component="h3" noWrap sx={{ fontWeight: 600 }} title={name}>
              {name}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {dateFormat.format(new Date(form.updatedAt ?? form.createdAt))} · {responses}
            </Typography>
          </Box>
          <IconButton
            size="small"
            aria-label={`Opciones de ${name}`}
            aria-haspopup="menu"
            onClick={(e) => onMenu(e.currentTarget, form)}
          >
            <MoreVertIcon fontSize="small" />
          </IconButton>
        </Stack>
        <Chip
          size="small"
          sx={{ mt: 1 }}
          label={form.enabled ? "Publicado" : "No publicado"}
          color={form.enabled ? "success" : "default"}
        />
      </CardContent>
    </Card>
  );
}
