"use client";
import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "motion/react";

export type AvisoView = {
  id: string;
  materia: string;
  professorNome?: string;
  tipo: "prova" | "trabalho";
  titulo: string;
  descricao?: string;
  data: string;
};

type Props = {
  avisos: AvisoView[];
  onClickDia?: (data: string) => void;
  onClickAviso?: (aviso: AvisoView) => void;
};

const DIAS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
const MESES = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
];

function isoLocal(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function corTipo(tipo: "prova" | "trabalho") {
  return tipo === "prova"
    ? "bg-red-500/15 text-red-700 border-red-500/40 dark:bg-red-500/20 dark:text-red-300 dark:border-red-500/40"
    : "bg-sky-500/15 text-sky-700 border-sky-500/40 dark:bg-sky-500/20 dark:text-sky-300 dark:border-sky-500/40";
}

export default function CalendarioMensal({
  avisos,
  onClickDia,
  onClickAviso,
}: Props) {
  const hoje = new Date();
  const [cursor, setCursor] = useState(
    new Date(hoje.getFullYear(), hoje.getMonth(), 1),
  );

  const ano = cursor.getFullYear();
  const mes = cursor.getMonth();
  const hojeIso = isoLocal(hoje);

  const semanas = useMemo(() => {
    const primeiro = new Date(ano, mes, 1);
    const inicio = new Date(primeiro);
    inicio.setDate(primeiro.getDate() - primeiro.getDay());
    const dias: Date[] = [];
    for (let i = 0; i < 42; i++) {
      const d = new Date(inicio);
      d.setDate(inicio.getDate() + i);
      dias.push(d);
    }
    const result: Date[][] = [];
    for (let i = 0; i < 6; i++) result.push(dias.slice(i * 7, i * 7 + 7));
    return result;
  }, [ano, mes]);

  const porData = useMemo(() => {
    const m = new Map<string, AvisoView[]>();
    for (const a of avisos) {
      const arr = m.get(a.data) ?? [];
      arr.push(a);
      m.set(a.data, arr);
    }
    return m;
  }, [avisos]);

  function navegar(delta: number) {
    setCursor(new Date(ano, mes + delta, 1));
  }

  function irParaHoje() {
    setCursor(new Date(hoje.getFullYear(), hoje.getMonth(), 1));
  }

  return (
    <div className="rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex items-center justify-between border-b border-zinc-200 p-3 dark:border-zinc-800">
        <button
          type="button"
          onClick={() => navegar(-1)}
          className="rounded-md px-2 py-1 text-sm text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
        >
          ← anterior
        </button>
        <div className="flex items-center gap-2">
          <h3 className="font-semibold capitalize">
            {MESES[mes]} de {ano}
          </h3>
          <button
            type="button"
            onClick={irParaHoje}
            className="rounded-md border border-zinc-200 px-2 py-0.5 text-xs text-zinc-500 transition hover:border-amber-500 hover:text-amber-600 dark:border-zinc-700 dark:hover:border-amber-400 dark:hover:text-amber-400"
          >
            hoje
          </button>
        </div>
        <button
          type="button"
          onClick={() => navegar(1)}
          className="rounded-md px-2 py-1 text-sm text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
        >
          próximo →
        </button>
      </div>

      <div className="grid grid-cols-7 border-b border-zinc-200 dark:border-zinc-800">
        {DIAS.map((d) => (
          <div
            key={d}
            className="px-2 py-2 text-center text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400"
          >
            {d}
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={`${ano}-${mes}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="grid grid-cols-7"
        >
          {semanas.flat().map((d, i) => {
            const iso = isoLocal(d);
            const ehMesAtual = d.getMonth() === mes;
            const ehHoje = iso === hojeIso;
            const itens = porData.get(iso) ?? [];
            return (
              <div
                key={i}
                onClick={onClickDia ? () => onClickDia(iso) : undefined}
                className={`min-h-[88px] border-b border-r border-zinc-200 p-1.5 text-xs transition dark:border-zinc-800 ${
                  ehMesAtual
                    ? "bg-white dark:bg-zinc-900"
                    : "bg-zinc-50 text-zinc-400 dark:bg-zinc-950/50 dark:text-zinc-600"
                } ${
                  onClickDia
                    ? "cursor-pointer hover:bg-amber-50/40 dark:hover:bg-amber-500/5"
                    : ""
                }`}
              >
                <div className="mb-1 flex items-center justify-between">
                  <span
                    className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-medium ${
                      ehHoje
                        ? "bg-amber-500 text-zinc-950 dark:bg-amber-400"
                        : "text-zinc-700 dark:text-zinc-300"
                    }`}
                  >
                    {d.getDate()}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5">
                  {itens.slice(0, 3).map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={
                        onClickAviso
                          ? (e) => {
                              e.stopPropagation();
                              onClickAviso(a);
                            }
                          : undefined
                      }
                      className={`truncate rounded border px-1.5 py-0.5 text-left text-[11px] font-medium transition ${corTipo(a.tipo)} ${
                        onClickAviso ? "cursor-pointer hover:opacity-80" : "cursor-default"
                      }`}
                      title={`${a.materia} · ${a.titulo}`}
                    >
                      {a.tipo === "prova" ? "P" : "T"} · {a.titulo}
                    </button>
                  ))}
                  {itens.length > 3 && (
                    <span className="text-[10px] text-zinc-500">
                      + {itens.length - 3} mais
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </motion.div>
      </AnimatePresence>

      <div className="flex flex-wrap gap-3 p-3 text-xs text-zinc-500 dark:text-zinc-400">
        <span className="inline-flex items-center gap-1">
          <span className="h-3 w-3 rounded border border-red-500/40 bg-red-500/15"></span>
          prova
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-3 w-3 rounded border border-sky-500/40 bg-sky-500/15"></span>
          trabalho
        </span>
      </div>
    </div>
  );
}
