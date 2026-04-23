"use client";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
} from "recharts";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

export type Materia = { nome: string; notas: (number | null)[] };

const CORES = [
  "#f59e0b",
  "#06b6d4",
  "#a78bfa",
  "#f472b6",
  "#34d399",
  "#f87171",
  "#60a5fa",
  "#fbbf24",
];

export default function NotasChart({
  materias,
  meta,
}: {
  materias: Materia[];
  meta: number;
}) {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const dark = mounted && resolvedTheme === "dark";
  const grid = dark ? "#27272a" : "#e4e4e7";
  const text = dark ? "#a1a1aa" : "#52525b";

  const data = [1, 2, 3, 4].map((b) => {
    const row: Record<string, number | string> = { bimestre: `B${b}` };
    materias.forEach((m) => {
      const v = m.notas[b - 1];
      if (v !== null && v !== undefined) row[m.nome] = v;
    });
    return row;
  });

  return (
    <div className="h-72 w-full rounded-lg border border-zinc-200 bg-white p-4 transition-colors dark:border-zinc-800 dark:bg-zinc-900">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 16, left: -16, bottom: 0 }}>
          <CartesianGrid stroke={grid} strokeDasharray="3 3" />
          <XAxis dataKey="bimestre" stroke={text} fontSize={12} />
          <YAxis domain={[0, 10]} stroke={text} fontSize={12} />
          <Tooltip
            contentStyle={{
              backgroundColor: dark ? "#18181b" : "#ffffff",
              border: `1px solid ${grid}`,
              borderRadius: 8,
              fontSize: 12,
            }}
            labelStyle={{ color: text }}
          />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <ReferenceLine
            y={meta}
            stroke="#f59e0b"
            strokeDasharray="4 4"
            label={{ value: `Meta ${meta}`, position: "right", fill: "#f59e0b", fontSize: 11 }}
          />
          {materias.map((m, i) => (
            <Line
              key={m.nome}
              type="monotone"
              dataKey={m.nome}
              stroke={CORES[i % CORES.length]}
              strokeWidth={2}
              connectNulls
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
              animationDuration={500}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
