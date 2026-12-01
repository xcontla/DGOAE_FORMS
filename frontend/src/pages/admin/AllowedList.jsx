import { Button, List, ListItem, ListItemText, Typography } from "@mui/material";
import PersonRemoveIcon from "@mui/icons-material/PersonRemoveOutlined";

const dateFormat = new Intl.DateTimeFormat("es-MX", { dateStyle: "medium" });

/** Correos externos con acceso; cada uno se puede quitar. */
export default function AllowedList({ items, onRevoke }) {
  if (items.length === 0) {
    return <Typography color="text.secondary">Todavía no hay correos externos con acceso.</Typography>;
  }
  return (
    <List disablePadding>
      {items.map((item) => (
        <ListItem
          key={item.email}
          divider
          disableGutters
          secondaryAction={
            <Button
              color="error"
              startIcon={<PersonRemoveIcon />}
              onClick={() => onRevoke(item.email)}
              aria-label={`Quitar acceso a ${item.email}`}
            >
              Quitar
            </Button>
          }
          sx={{ pr: 14 }}
        >
          <ListItemText
            primary={item.email}
            secondary={[
              item.note,
              `Agregado ${item.createdAt ? dateFormat.format(new Date(item.createdAt)) : ""}${item.addedBy ? ` por ${item.addedBy}` : ""}`,
            ]
              .filter(Boolean)
              .join(" · ")}
            slotProps={{ primary: { sx: { wordBreak: "break-all" } } }}
          />
        </ListItem>
      ))}
    </List>
  );
}
