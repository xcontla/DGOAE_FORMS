import { useNavigate } from "react-router";
import { Autocomplete, TextField } from "@mui/material";

/** Buscador de formularios en el encabezado: al elegir uno, abre el editor. */
export default function FormSearch({ forms }) {
  const navigate = useNavigate();
  return (
    <Autocomplete
      options={forms ?? []}
      getOptionLabel={(f) => f.name || "Sin título"}
      onChange={(_, f) => f && navigate(`/form/${f.id}`)}
      noOptionsText="Sin resultados"
      sx={{ width: "100%", maxWidth: 700 }}
      size="small"
      renderInput={(params) => <TextField {...params} label="Buscar formulario" />}
    />
  );
}
