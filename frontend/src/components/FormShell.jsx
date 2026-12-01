import { Box, Container, Paper, Stack, Typography } from "@mui/material";
import { images } from "../lib/assets.js";
import { Main } from "./Page.jsx";
import { usePageTitle } from "../hooks/usePageTitle.js";

/** Marco común para responder y para la vista previa: logos, título y descripción. */
export default function FormShell({ name, description, pageTitle = name, children }) {
  usePageTitle(pageTitle);
  return (
    <Main sx={{ py: 3 }}>
      <Container maxWidth="md">
        <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", mb: 2, gap: 2 }}>
          <Box component="img" src={images.unamFull} alt="UNAM" sx={{ width: { xs: "45%", sm: 320 } }} />
          <Box component="img" src={images.dgoaeFull} alt="DGOAE" sx={{ width: { xs: "45%", sm: 320 } }} />
        </Stack>
        <Paper sx={{ p: 3, borderTop: 8, borderColor: "primary.main", mb: 2 }}>
          <Typography variant="h4" component="h1" sx={{ fontSize: { xs: 22, md: 26 }, fontWeight: 600 }}>
            {name}
          </Typography>
          {description && (
            <Typography sx={{ mt: 1, fontSize: 15, whiteSpace: "pre-line" }} color="text.secondary">
              {description}
            </Typography>
          )}
        </Paper>
        <Stack spacing={2}>{children}</Stack>
      </Container>
    </Main>
  );
}
