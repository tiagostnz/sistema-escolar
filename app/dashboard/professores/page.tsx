"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import Card from "@/components/ui/Card";
import PageTitle from "@/components/ui/PageTitle";

const professores = [
  { nome: "Prof. Ana Silva", materia: "Matemática" },
  { nome: "Prof. Carlos Lima", materia: "Português" },
  { nome: "Prof. Beatriz Souza", materia: "História" },
  { nome: "Prof. Diego Rocha", materia: "Física" },
];

const materias = Array.from(new Set(professores.map((p) => p.materia)));

export default function ProfessoresPage() {
  const [filtro, setFiltro] = useState("");
  const filtrados = filtro
    ? professores.filter((p) => p.materia === filtro)
    : professores;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
    >
      <PageTitle>Professores</PageTitle>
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

      {filtrados.length > 0 ? (
        <div className="space-y-2">
          <AnimatePresence initial={false}>
            {filtrados.map((p) => (
              <motion.div
                key={p.nome}
                layout
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.18 }}
                whileHover={{ x: 4 }}
              >
                <Card>
                  <strong>{p.nome}</strong>
                  <span className="text-zinc-500"> — {p.materia}</span>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <p className="text-sm text-zinc-500">
          Nenhum professor encontrado para essa matéria.
        </p>
      )}
    </motion.div>
  );
}
