import { useNavigate } from "react-router";
import { ListItemIcon, Menu, MenuItem } from "@mui/material";
import LinkIcon from "@mui/icons-material/Link";
import QrCodeIcon from "@mui/icons-material/QrCode2";
import FileCopyIcon from "@mui/icons-material/FileCopy";
import EditIcon from "@mui/icons-material/Edit";

/** Menú de una tarjeta: editar, copiar URL, QR y duplicar. */
export default function FormMenu({ menu, onClose, onCopyUrl, onShare, onDuplicate }) {
  const navigate = useNavigate();
  const form = menu?.form;
  const items = [
    ["Editar", EditIcon, () => navigate(`/form/${form.id}`)],
    ["Copiar URL", LinkIcon, () => onCopyUrl(form)],
    ["Descargar QR", QrCodeIcon, () => onShare(form)],
    ["Duplicar formulario", FileCopyIcon, () => onDuplicate(form)],
  ];
  return (
    <Menu anchorEl={menu?.anchor} open={Boolean(menu)} onClose={onClose}>
      {items.map(([label, Icon, action]) => (
        <MenuItem
          key={label}
          onClick={() => {
            onClose();
            action();
          }}
        >
          <ListItemIcon>
            <Icon fontSize="small" />
          </ListItemIcon>
          {label}
        </MenuItem>
      ))}
    </Menu>
  );
}
