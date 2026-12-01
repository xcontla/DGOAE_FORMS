import { Chip, Paper, Stack, Typography } from "@mui/material";

const chipList = (values) => (
  <Stack component="ul" direction="row" useFlexGap sx={{ flexWrap: "wrap", gap: 1, listStyle: "none", p: 0, m: 0 }}>
    {values.map((v) => (
      <li key={v}>
        <Chip label={v} size="small" />
      </li>
    ))}
  </Stack>
);

/** Explica quién entra sin estar en la lista y quién administra. Se configura en el servidor. */
export default function AccessRules({ domains, admins }) {
  return (
    <Paper component="section" aria-labelledby="reglas" variant="outlined" sx={{ p: 3 }}>
      <Typography id="reglas" component="h2" variant="h6" sx={{ mb: 2 }}>
        Quién puede entrar
      </Typography>
      <Stack spacing={2}>
        <div>
          <Typography sx={{ fontWeight: 500 }}>Correos institucionales</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            Entran sin registrarse, incluidos los subdominios (por ejemplo, @comunidad.unam.mx). Cada quien ve solo sus
            formularios.
          </Typography>
          {chipList(domains.map((d) => `@${d}`))}
        </div>
        <div>
          <Typography sx={{ fontWeight: 500 }}>Administradores</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            Pueden dar acceso a correos externos. Se definen en el servidor (ADMIN_EMAILS en el archivo .env).
          </Typography>
          {chipList(admins)}
        </div>
        <div>
          <Typography sx={{ fontWeight: 500 }}>Correos externos</Typography>
          <Typography variant="body2" color="text.secondary">
            Cualquier otro correo (Gmail, Outlook…) solo entra si está en la lista de abajo.
          </Typography>
        </div>
      </Stack>
    </Paper>
  );
}
