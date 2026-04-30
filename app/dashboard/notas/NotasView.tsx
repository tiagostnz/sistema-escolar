"use client";
import { motion, AnimatePresence } from "motion/react";

type MateriaView = {
  nome: string;
  mediaAprovacao: number;
  notas: (number | null)[];
};

const TOTAL_BIMESTRES = 4;

function projetarAprovacao(m: MateriaView) {
  const dadas = m.notas.filter((n): n is number => n !== null);
  const soma = dadas.reduce((a, b) => a + b, 0);
  const restantes = TOTAL_BIMESTRES - dadas.length;
  const mediaFinal = soma / TOTAL_BIMESTRES;
  const alvo = m.mediaAprovacao;

  if (restantes === 0) {
    return mediaFinal >= alvo
      ? {
          texto: `Aprovado com média final ${mediaFinal.toFixed(2)}`,
          cor: "text-emerald-500 dark:text-emerald-400",
        }
      : {
          texto: `De recuperação — média final ${mediaFinal.toFixed(2)} (mínimo ${alvo})`,
          cor: "text-red-500 dark:text-red-400",
        };
  }

  const necessaria = (alvo * TOTAL_BIMESTRES - soma) / restantes;
  if (necessaria > 10) {
    return {
      texto: "Recuperação garantida — não é mais possível alcançar a média",
      cor: "text-red-500 dark:text-red-400",
    };
  }
  if (necessaria <= 0) {
    return {
      texto: "Aprovação já garantida",
      cor: "text-emerald-500 dark:text-emerald-400",
    };
  }
  return {
    texto: `Precisa tirar ${necessaria.toFixed(2)} nos ${restantes} bimestre(s) restantes pra não ficar de recuperação`,
    cor: "text-amber-600 dark:text-amber-400",
  };
}

export default function NotasView({ materias }: { materias: MateriaView[] }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
    >
      <div className="space-y-3">
        <AnimatePresence initial={false}>
          {materias.map((m) => {
            const dadas = m.notas.filter((n): n is number => n !== null);
            const mediaAtual = dadas.length
              ? dadas.reduce((a, b) => a + b, 0) / dadas.length
              : 0;
            const restantes = TOTAL_BIMESTRES - dadas.length;
            const status = projetarAprovacao(m);

            return (
              <motion.div
                key={m.nome}
                layout
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18 }}
                className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
              >
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="font-semibold">{m.nome}</h3>
                  <span className="text-xs text-zinc-500">
                    aprovação: {m.mediaAprovacao.toFixed(1)}
                  </span>
                </div>
                <div className="mb-3 grid grid-cols-4 gap-2">
                  {m.notas.map((n, bi) => (
                    <div key={bi}>
                      <label className="mb-1 block text-xs text-zinc-500">
                        B{bi + 1}
                      </label>
                      <div className="rounded-md border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm tabular-nums dark:border-zinc-800 dark:bg-zinc-950/40">
                        {n === null ? <span className="text-zinc-400">—</span> : n.toFixed(1)}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
                  <span className="text-zinc-500 dark:text-zinc-400">
                    Média atual:{" "}
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                      {mediaAtual.toFixed(2)}
                    </span>
                  </span>
                  <span className="text-zinc-500 dark:text-zinc-400">
                    Restantes:{" "}
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                      {restantes}
                    </span>
                  </span>
                </div>
                <div className="mt-2 text-sm">
                  <span className={`font-medium ${status.cor}`}>{status.texto}</span>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
