import { Box } from "@mui/material";
import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { visuallyHidden } from "../../lib/a11y.js";

const percent = (count, total) => (total ? Math.round((count / total) * 100) : 0);

/**
 * Barras horizontales con el número a la vista (no solo al pasar el ratón).
 * Los lectores de pantalla reciben la misma información como tabla.
 */
export default function BarSummary({ title, rows, answered }) {
  return (
    <Box component="figure" sx={{ m: 0 }}>
      <Box aria-hidden>
        <ResponsiveContainer width="100%" height={Math.max(160, rows.length * 44)}>
          <BarChart data={rows} layout="vertical" margin={{ left: 16, right: 40 }}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} />
            <XAxis type="number" allowDecimals={false} />
            <YAxis type="category" dataKey="option" width={160} tick={{ fontSize: 13 }} />
            <Tooltip formatter={(v) => [v, "Respuestas"]} />
            <Bar dataKey="count" fill="#6e2594" radius={[0, 4, 4, 0]}>
              <LabelList dataKey="count" position="right" style={{ fill: "#202124", fontSize: 13 }} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </Box>
      <Box component="table" sx={visuallyHidden}>
        <caption>{title}</caption>
        <thead>
          <tr>
            <th scope="col">Opción</th>
            <th scope="col">Respuestas</th>
            <th scope="col">Porcentaje</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.option}>
              <th scope="row">{r.option}</th>
              <td>{r.count}</td>
              <td>{percent(r.count, answered)}%</td>
            </tr>
          ))}
        </tbody>
      </Box>
    </Box>
  );
}
