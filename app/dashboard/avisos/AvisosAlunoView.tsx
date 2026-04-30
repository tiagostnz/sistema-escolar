"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import CalendarioMensal, {
  type AvisoView,
} from "@/components/calendario/CalendarioMensal";

function formatarData(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    weekday: "long",
  });
}

export default function AvisosAlunoView({ avisos }: { avisos: AvisoView[] }) {
  const [selecionado, setSelecionado] = useState<AvisoView | null>(null);

  return (
    <>
      <CalendarioMensal avisos={avisos} onClickAviso={setSelecionado} />

      <AnimatePresence>
        {selecionado && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
            onClick={() => setSelecionado(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.15 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div className="mb-3 flex items-start justify-between gap-3">
                <div>
                  <span
                    className={`inline-block rounded border px-2 py-0.5 text-xs font-medium uppercase tracking-wide ${
                      selecionado.tipo === "prova"
                        ? "border-red-500/40 bg-red-500/15 text-red-700 dark:text-red-300"
                        : "border-sky-500/40 bg-sky-500/15 text-sky-700 dark:text-sky-300"
                    }`}
                  >
                    {selecionado.tipo}
                  </span>
                  <h3 className="mt-2 text-lg font-semibold">{selecionado.titulo}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelecionado(null)}
                  className="text-zinc-400 transition hover:text-zinc-700 dark:hover:text-zinc-200"
                  aria-label="Fechar"
                >
                  ×
                </button>
              </div>
              <dl className="space-y-2 text-sm">
                <div>
                  <dt className="text-xs uppercase tracking-wide text-zinc-500">Matéria</dt>
                  <dd>{selecionado.materia}</dd>
                </div>
                {selecionado.professorNome && (
                  <div>
                    <dt className="text-xs uppercase tracking-wide text-zinc-500">Professor</dt>
                    <dd>{selecionado.professorNome}</dd>
                  </div>
                )}
                <div>
                  <dt className="text-xs uppercase tracking-wide text-zinc-500">Data</dt>
                  <dd className="capitalize">{formatarData(selecionado.data)}</dd>
                </div>
                {selecionado.descricao && (
                  <div>
                    <dt className="text-xs uppercase tracking-wide text-zinc-500">Descrição</dt>
                    <dd className="whitespace-pre-wrap">{selecionado.descricao}</dd>
                  </div>
                )}
              </dl>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
