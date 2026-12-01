import { Box } from "@mui/material";
import { imageUrl } from "../../api/client.js";

/** Imagen de una pregunta u opción, con su texto alternativo. */
export default function QuestionImage({ image, sx }) {
  if (!image?.id) return null;
  return (
    <Box
      component="img"
      src={imageUrl(image.id)}
      alt={image.alt ?? ""}
      loading="lazy"
      sx={{ display: "block", maxWidth: "100%", maxHeight: 360, borderRadius: 1, my: 1, ...sx }}
    />
  );
}

/** Texto de una opción, con su imagen si la tiene. */
export function OptionLabel({ option }) {
  if (!option.image?.id) return option.optionText;
  return (
    <Box sx={{ py: 0.5 }}>
      <span>{option.optionText}</span>
      <QuestionImage image={option.image} sx={{ maxHeight: 200, my: 0.5 }} />
    </Box>
  );
}
