import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from "@mui/material";
import { visuallyHidden } from "../../lib/a11y.js";

/** Conteo por fila y columna de una cuadrícula. */
export default function GridSummary({ title, columns, rows }) {
  return (
    <TableContainer>
      <Table size="small">
        <caption style={visuallyHidden}>{title}</caption>
        <TableHead>
          <TableRow>
            <TableCell component="th" scope="col">
              <span style={visuallyHidden}>Afirmación</span>
            </TableCell>
            {columns.map((c) => (
              <TableCell key={c} component="th" scope="col" align="center" sx={{ fontWeight: 600 }}>
                {c}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map(({ row, counts }) => (
            <TableRow key={row}>
              <TableCell component="th" scope="row">
                {row}
              </TableCell>
              {columns.map((c) => (
                <TableCell key={c} align="center">
                  {counts[c]}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
