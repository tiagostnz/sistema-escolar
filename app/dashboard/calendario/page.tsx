"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import Card from "@/components/ui/Card";
import PageTitle from "@/components/ui/PageTitle";

type Aula = { materia: string; horario: string };
type Dia = { dia: string; aulas: Aula[] };

const calendario: Dia[] = [
  {
    dia: "Segunda",
    aulas: [
      { materia: "Matemática", horario: "08:00" },
      { materia: "Português", horario: "09:00" },
      { materia: "Física", horario: "10:00" },
      { materia: "Biologia", horario: "11:00" },
    ],
  },
  {
    dia: "Terça",
    aulas: [
      { materia: "História", horario: "08:00" },
      { materia: "Física", horario: "09:00" },
      { materia: "Matemática", horario: "10:00" },
      { materia: "Inglês", horario: "11:00" },
    ],
  },
  {
    dia: "Quarta",
    aulas: [
      { materia: "Matemática", horario: "08:00" },
      { materia: "História", horario: "09:00" },
      { materia: "Química", horario: "10:00" },
      { materia: "Português", horario: "11:00" },
    ],
  },
  {
    dia: "Quinta",
    aulas: [
      { materia: "Português", horario: "08:00" },
      { materia: "Física", horario: "09:00" },
      { materia: "Geografia", horario: "10:00" },
      { materia: "Biologia", horario: "11:00" },
    ],
  },
  {
    dia: "Sexta",
    aulas: [
      { materia: "Matemática", horario: "08:00" },
      { materia: "Português", horario: "09:00" },
      { materia: "Inglês", horario: "10:00" },
      { materia: "História", horario: "11:00" },
    ],
  },
];

const materias = Array.from(
  new Set(calendario.flatMap((d) => d.aulas.map((a) => a.materia))),
).sort();

export default function CalendarioPage() {
  const [filtro, setFiltro] = useState("");

  const dias = calendario
    .map((d) => ({
      ...d,
      aulas: filtro ? d.aulas.filter((a) => a.materia === filtro) : d.aulas,
    }))
    .filter((d) => d.aulas.length > 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
    >
      <PageTitle>Calendário de Aulas</PageTitle>

      <select
        value={filtro}
        onChange={(e) => setFiltro(e.target.value)}
        className="mb-4 rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none transition focus:border-amber-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:focus:border-amber-400"
      >
        <option value="">Todas as matérias</option>
        {materias.map((m) => (
          <option key={m} value={m}>
            {m}
          </option>
        ))}
      </select>

      {dias.length > 0 ? (
        <div className="grid gap-3">
          <AnimatePresence initial={false}>
            {dias.map((d, i) => (
              <motion.div
                key={d.dia}
                layout
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.18, delay: i * 0.03 }}
              >
                <Card>
                  <strong className="text-amber-600 dark:text-amber-400">
                    {d.dia}
                  </strong>
                  <ul className="mt-2 space-y-1 text-sm text-zinc-700 dark:text-zinc-300">
                    {d.aulas.map((a, j) => (
                      <li
                        key={j}
                        className="border-l-2 border-zinc-300 pl-2 dark:border-zinc-700"
                      >
                        <span className="font-medium">{a.materia}</span>
                        <span className="text-zinc-500"> — {a.horario}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <p className="text-sm text-zinc-500">
          Nenhuma aula encontrada para essa matéria.
        </p>
      )}
    </motion.div>
  );
}
