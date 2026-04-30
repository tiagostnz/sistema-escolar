                                                                                                                                                                                                                                                                                                                                                                                                                "use client";
import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import Card from "@/components/ui/Card";

export type ProfessorView = {
  nome: string;
  matricula: string;
  materias: string[];
};

export type Aula = { materia: string; horario: string };
export type Dia = { dia: string; aulas: Aula[] };

export default function CalendarioClient({
  professores,
  calendario,
  professorPorMateria,
}: {
  professores: ProfessorView[];
  calendario: Dia[];
  professorPorMateria: Record<string, string>;
}) {
  const [filtroMateria, setFiltroMateria] = useState("");
  const [filtroProfessor, setFiltroProfessor] = useState("");

  const materias = useMemo(() => {
    const set = new Set<string>();
    for (const d of calendario) for (const a of d.aulas) set.add(a.materia);
    for (const p of professores) for (const m of p.materias) set.add(m);
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [calendario, professores]);

  const profSelecionado = useMemo(
    () => professores.find((p) => p.matricula === filtroProfessor) ?? null,
    [professores, filtroProfessor],
  );

  const profsFiltrados = useMemo(() => {
    return professores.filter((p) => {
      if (filtroProfessor && p.matricula !== filtroProfessor) return false;
      if (filtroMateria && !p.materias.includes(filtroMateria)) return false;
      return true;
    });
  }, [professores, filtroMateria, filtroProfessor]);

  const dias = useMemo(() => {
    return calendario
      .map((d) => ({
        ...d,
        aulas: d.aulas.filter((a) => {
          if (filtroMateria && a.materia !== filtroMateria) return false;
          if (profSelecionado && !profSelecionado.materias.includes(a.materia)) {
            return false;
          }
          return true;
        }),
      }))
      .filter((d) => d.aulas.length > 0);
  }, [calendario, filtroMateria, profSelecionado]);

  function limparFiltros() {
    setFiltroMateria("");
    setFiltroProfessor("");
  }

  const algumFiltroAtivo = filtroMateria !== "" || filtroProfessor !== "";

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
    >
      <div className="mb-6 flex flex-wrap items-end gap-3">
        <div>
          <label
            htmlFor="filtro-materia"
            className="mb-1 block text-xs uppercase tracking-wide text-zinc-500 dark:text-zinc-400"
          >
            Matéria
          </label>
          <select
            id="filtro-materia"
            value={filtroMateria}
            onChange={(e) => setFiltroMateria(e.target.value)}
            className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none transition focus:border-amber-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:focus:border-amber-400"
          >
            <option value="">Todas</option>
            {materias.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="filtro-professor"
            className="mb-1 block text-xs uppercase tracking-wide text-zinc-500 dark:text-zinc-400"
          >
            Professor
          </label>
          <select
            id="filtro-professor"
            value={filtroProfessor}
            onChange={(e) => setFiltroProfessor(e.target.value)}
            className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none transition focus:border-amber-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:focus:border-amber-400"
          >
            <option value="">Todos</option>
            {professores.map((p) => (
              <option key={p.matricula} value={p.matricula}>
                {p.nome}
              </option>
            ))}
          </select>
        </div>

        {algumFiltroAtivo && (
          <button
            type="button"
            onClick={limparFiltros}
            className="rounded-md px-2 py-2 text-xs text-zinc-500 transition hover:text-amber-600 dark:hover:text-amber-400"
          >
            limpar filtros
          </button>
        )}
      </div>

      <h3 className="mb-2 text-xs uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
        Professores
      </h3>
      {profsFiltrados.length > 0 ? (
        <div className="mb-8 space-y-2">
          <AnimatePresence initial={false}>
            {profsFiltrados.map((p) => (
              <motion.div
                key={p.matricula}
                layout
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.18 }}
              >
                <Card>
                  <div className="flex items-baseline justify-between gap-3">
                    <strong>{p.nome}</strong>
                    <span className="text-xs text-zinc-500">
                      matrícula {p.matricula}
                    </span>
                  </div>
                  <div className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                    {p.materias.join(" · ")}
                  </div>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <p className="mb-8 text-sm text-zinc-500">
          Nenhum professor encontrado com esses filtros.
        </p>
      )}

      <h3 className="mb-2 text-xs uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
        Calendário semanal
      </h3>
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
                    {d.aulas.map((a, j) => {
                      const prof = professorPorMateria[a.materia];
                      return (
                        <li
                          key={j}
                          className="border-l-2 border-zinc-300 pl-2 dark:border-zinc-700"
                        >
                          <span className="font-medium">{a.materia}</span>
                          <span className="text-zinc-500"> — {a.horario}</span>
                          <span className="text-zinc-500">
                            {" · "}
                            {prof ?? <span className="italic">prof. não cadastrado</span>}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <p className="text-sm text-zinc-500">
          Nenhuma aula encontrada com esses filtros.
        </p>
      )}
    </motion.div>
  );
}
