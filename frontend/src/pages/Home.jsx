import { useState } from "react";
import { useNavigate } from "react-router";
import {
  Alert,
  Autocomplete,
  Box,
  ButtonBase,
  Card,
  CardActionArea,
  CardContent,
  CardMedia,
  Chip,
  Container,
  IconButton,
  ListItemIcon,
  Menu,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import LinkIcon from "@mui/icons-material/Link";
import QrCodeIcon from "@mui/icons-material/QrCode2";
import FileCopyIcon from "@mui/icons-material/FileCopy";
import EditIcon from "@mui/icons-material/Edit";
import { formsApi } from "../api/client.js";
import { useSession } from "../auth/SessionProvider.jsx";
import AppHeader from "../components/AppHeader.jsx";
import Footer from "../components/Footer.jsx";
import ShareDialog, { shareUrlFor } from "../components/ShareDialog.jsx";
import { useFeedback } from "../components/Feedback.jsx";
import { Loading } from "../components/Status.jsx";
import { useForms } from "../hooks/useForms.js";
import { cardImages, templateImages } from "../lib/assets.js";
import { TEMPLATES } from "../lib/content.js";

const dateFormat = new Intl.DateTimeFormat("es-MX", { dateStyle: "medium" });

function FormSearch({ forms }) {
  const navigate = useNavigate();
  return (
    <Autocomplete
      options={forms ?? []}
      getOptionLabel={(f) => f.name || "Sin título"}
      onChange={(_, f) => f && navigate(`/form/${f.id}`)}
      sx={{ width: "100%", maxWidth: 700 }}
      size="small"
      renderInput={(params) => <TextField {...params} label="Buscar Formulario" />}
    />
  );
}

function Templates() {
  const navigate = useNavigate();
  const { notify } = useFeedback();
  const [creating, setCreating] = useState(false);

  const create = async (template) => {
    setCreating(true);
    const id = crypto.randomUUID();
    try {
      await formsApi.save(id, template.form);
      navigate(`/form/${id}`);
    } catch (err) {
      notify(`No se pudo crear el formulario: ${err.message}`, "error");
      setCreating(false);
    }
  };

  return (
    <Box sx={{ bgcolor: "background.default", py: 4 }}>
      <Container>
        <Typography sx={{ mb: 2 }}>Empezar con un nuevo formulario</Typography>
        <Stack direction="row" spacing={3} useFlexGap sx={{ flexWrap: "wrap" }}>
          {TEMPLATES.map((t) => (
            <Box key={t.key} sx={{ width: { xs: "45%", sm: 180 } }}>
              <ButtonBase
                onClick={() => create(t)}
                disabled={creating}
                sx={{
                  width: "100%",
                  aspectRatio: "4 / 3",
                  bgcolor: "common.white",
                  border: 1,
                  borderColor: "divider",
                  borderRadius: 1,
                  "&:hover": { borderColor: "secondary.main" },
                }}
              >
                <Box component="img" src={templateImages[t.image]} alt="" sx={{ maxHeight: "70%", maxWidth: "70%" }} />
              </ButtonBase>
              <Typography sx={{ mt: 1, fontSize: 14, fontWeight: 500 }}>{t.title}</Typography>
            </Box>
          ))}
        </Stack>
      </Container>
    </Box>
  );
}

function FormCard({ form, image, onMenu }) {
  const navigate = useNavigate();
  return (
    <Card variant="outlined" sx={{ "&:hover": { borderColor: "secondary.main" } }}>
      <CardActionArea onClick={() => navigate(`/form/${form.id}`)}>
        <CardMedia component="img" image={image} alt="" sx={{ height: 140, objectFit: "contain", bgcolor: "#f8f8fb" }} />
      </CardActionArea>
      <CardContent sx={{ pb: "12px !important" }}>
        <Stack direction="row" sx={{ alignItems: "flex-start" }}>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography noWrap sx={{ fontWeight: 600 }} title={form.name}>
              {form.name || "Sin título"}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {dateFormat.format(new Date(form.updatedAt ?? form.createdAt))} · {form.responseCount} respuesta
              {form.responseCount === 1 ? "" : "s"}
            </Typography>
          </Box>
          <IconButton size="small" aria-label="Opciones" onClick={(e) => onMenu(e.currentTarget, form)}>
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

export default function Home() {
  const { user } = useSession();
  const { forms, error, reload } = useForms();
  const { notify, confirm } = useFeedback();
  const navigate = useNavigate();
  const [menu, setMenu] = useState(null); // { anchor, form }
  const [sharing, setSharing] = useState(null);

  const closeMenu = () => setMenu(null);

  const copyUrl = async (form) => {
    closeMenu();
    await navigator.clipboard.writeText(shareUrlFor(form.publicId));
    notify("La URL se copió en el portapapeles.");
  };

  const duplicate = async (form) => {
    closeMenu();
    if (!(await confirm("¿Quieres duplicar el formulario?", form.name))) return;
    try {
      await formsApi.duplicate(form.id);
      notify(`Se duplicó el formulario «${form.name}».`);
      reload();
    } catch (err) {
      notify(err.message, "error");
    }
  };

  return (
    <>
      <AppHeader>
        <FormSearch forms={forms} />
      </AppHeader>
      <Templates />
      <Container sx={{ flex: 1, py: 4 }}>
        <Stack direction="row" sx={{ justifyContent: "space-between", mb: 2 }}>
          <Typography sx={{ fontWeight: 500 }}>Formularios recientes</Typography>
          <Typography color="text.secondary" variant="body2">
            Archivos de {user?.name ?? user?.email}
          </Typography>
        </Stack>

        {error && <Alert severity="error">No se pudieron cargar tus formularios: {error.message}</Alert>}
        {!forms && !error && <Loading />}
        {forms?.length === 0 && (
          <Typography color="text.secondary">Aún no tienes formularios. Crea uno con las plantillas de arriba.</Typography>
        )}

        <Box
          sx={{
            display: "grid",
            gap: 2,
            gridTemplateColumns: { xs: "repeat(2, 1fr)", md: "repeat(3, 1fr)", lg: "repeat(4, 1fr)" },
          }}
        >
          {forms?.map((form, i) => (
            <FormCard
              key={form.id}
              form={form}
              image={cardImages[i % cardImages.length]}
              onMenu={(anchor, f) => setMenu({ anchor, form: f })}
            />
          ))}
        </Box>
      </Container>

      <Menu anchorEl={menu?.anchor} open={Boolean(menu)} onClose={closeMenu}>
        <MenuItem onClick={() => navigate(`/form/${menu.form.id}`)}>
          <ListItemIcon>
            <EditIcon fontSize="small" />
          </ListItemIcon>
          Editar
        </MenuItem>
        <MenuItem onClick={() => copyUrl(menu.form)}>
          <ListItemIcon>
            <LinkIcon fontSize="small" />
          </ListItemIcon>
          Copiar URL
        </MenuItem>
        <MenuItem
          onClick={() => {
            setSharing(menu.form);
            closeMenu();
          }}
        >
          <ListItemIcon>
            <QrCodeIcon fontSize="small" />
          </ListItemIcon>
          Descargar QR
        </MenuItem>
        <MenuItem onClick={() => duplicate(menu.form)}>
          <ListItemIcon>
            <FileCopyIcon fontSize="small" />
          </ListItemIcon>
          Duplicar Formulario
        </MenuItem>
      </Menu>

      <ShareDialog form={sharing} onClose={() => setSharing(null)} />
      <Footer />
    </>
  );
}
