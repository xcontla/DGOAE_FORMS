import { useState } from "react";
import { useNavigate } from "react-router";
import { Box, ButtonBase, Container, Stack, Typography } from "@mui/material";
import { formsApi } from "../../api/client.js";
import { useFeedback } from "../../components/Feedback.jsx";
import { templateImages } from "../../lib/assets.js";
import { TEMPLATES } from "../../lib/content.js";

/** Plantillas para crear un formulario nuevo. */
export default function Templates() {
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
    <Box component="section" aria-labelledby="plantillas" sx={{ bgcolor: "background.default", py: 4 }}>
      <Container>
        <Typography id="plantillas" component="h2" sx={{ mb: 2, fontSize: 16, fontWeight: 500 }}>
          Empezar con un nuevo formulario
        </Typography>
        <Stack component="ul" direction="row" spacing={3} useFlexGap sx={{ flexWrap: "wrap", listStyle: "none", p: 0, m: 0 }}>
          {TEMPLATES.map((t) => (
            <Box component="li" key={t.key} sx={{ width: { xs: "45%", sm: 180 } }}>
              {/* Todo el bloque es el botón: la imagen es decorativa y el texto le da nombre. */}
              <ButtonBase
                onClick={() => create(t)}
                disabled={creating}
                sx={{ display: "block", width: "100%", textAlign: "left", borderRadius: 1 }}
              >
                <Box
                  sx={{
                    aspectRatio: "4 / 3",
                    bgcolor: "common.white",
                    border: 1,
                    borderColor: "divider",
                    borderRadius: 1,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    "&:hover": { borderColor: "secondary.main" },
                  }}
                >
                  <Box component="img" src={templateImages[t.image]} alt="" sx={{ maxHeight: "70%", maxWidth: "70%" }} />
                </Box>
                <Typography component="span" sx={{ display: "block", mt: 1, fontSize: 14, fontWeight: 500 }}>
                  {t.title}
                </Typography>
              </ButtonBase>
            </Box>
          ))}
        </Stack>
      </Container>
    </Box>
  );
}
