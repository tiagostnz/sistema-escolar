"use client";
import { useSyncExternalStore } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { motion, AnimatePresence } from "motion/react";
import { z } from "zod";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import PageTitle from "@/components/ui/PageTitle";
import FieldError from "@/components/ui/FieldError";
import NotasChart from "./NotasChart";

type Materia = { nome: string; notas: (number | null)[] };
type Dados = { materias: Materia[]; meta: number };

const TOTAL_BIMESTRES = 4;
const DEFAULT: Dados = { materias: [], meta: 7 };

let cachedRaw: string | null = null;
let cachedDados: Dados = DEFAULT;
const listeners = new Set<() => void>();

function getSnapshot(): Dados {
  const raw = localStorage.getItem("notas");
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try {
      cachedDados = raw ? { ...DEFAULT, ...JSON.parse(raw) } : DEFAULT;
    } catch {
      cachedDados = DEFAULT;
    }
  }
  return cachedDados;
}

function getServerSnapshot(): Dados {
  return DEFAULT;
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

function salvar(next: Dados) {
  cachedRaw = JSON.stringify(next);
  cachedDados = next;
  localStorage.setItem("notas", cachedRaw);
  listeners.forEach((l) => l());
}

function projetar(m: Materia, meta: number) {
  const dadas = m.notas.filter((n): n is number => n !== null);
  const soma = dadas.reduce((a, b) => a + b, 0);
  const restantes = TOTAL_BIMESTRES - dadas.length;
  const mediaAtual = dadas.length ? soma / dadas.length : 0;
  const mediaFinal = soma / TOTAL_BIMESTRES;
  const necessaria = restantes > 0 ? (meta * TOTAL_BIMESTRES - soma) / restantes : null;

  let status: { texto: string; cor: string };
  if (restantes === 0) {
    status =
      mediaFinal >= meta
        ? { texto: `Meta atingida (${mediaFinal.toFixed(2)})`, cor: "text-emerald-500 dark:text-emerald-400" }
        : { texto: `Meta não atingida (${mediaFinal.toFixed(2)})`, cor: "text-red-500 dark:text-red-400" };
  } else if (necessaria !== null && necessaria > 10) {
    status = { texto: "Matematicamente impossível", cor: "text-red-500 dark:text-red-400" };
  } else if (necessaria !== null && necessaria <= 0) {
    status = { texto: "Meta já garantida", cor: "text-emerald-500 dark:text-emerald-400" };
  } else {
    status = {
      texto: `Precisa tirar ${necessaria!.toFixed(2)} nos ${restantes} bimestre(s) restantes`,
      cor: "text-amber-600 dark:text-amber-400",
    };
  }

  return { mediaAtual, restantes, status };
}

const MateriaSchema = z.object({
  nome: z.string().trim().min(1, { error: "Informe o nome da matéria" }),
});
type MateriaForm = z.infer<typeof MateriaSchema>;

export default function NotasPage() {
  const { materias, meta } = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<MateriaForm>({ resolver: zodResolver(MateriaSchema) });

  function addMateria({ nome }: MateriaForm) {
    const limpo = nome.trim();
    if (materias.some((m) => m.nome.toLowerCase() === limpo.toLowerCase())) {
      toast.error(`A matéria "${limpo}" já foi cadastrada.`);
      return;
    }
    salvar({
      materias: [...materias, { nome: limpo, notas: Array(TOTAL_BIMESTRES).fill(null) }],
      meta,
    });
    toast.success(`Matéria "${limpo}" adicionada.`);
    reset();
  }

  function updateNota(mi: number, bi: number, valor: string) {
    const v = valor === "" ? null : Math.max(0, Math.min(10, parseFloat(valor)));
    const novas = materias.map((m, i) =>
      i === mi
        ? {
            ...m,
            notas: m.notas.map((n, j) =>
              j === bi ? (isNaN(v as number) ? null : v) : n,
            ),
          }
        : m,
    );
    salvar({ materias: novas, meta });
  }

  function removerMateria(mi: number) {
    const nome = materias[mi].nome;
    salvar({ materias: materias.filter((_, i) => i !== mi), meta });
    toast.success(`"${nome}" removida.`);
  }

  function atualizarMeta(v: number) {
    const val = Math.max(0, Math.min(10, v));
    salvar({ materias, meta: val });
  }

  const temNotas = materias.some((m) => m.notas.some((n) => n !== null));

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
    >
      <PageTitle>Notas e Projeção</PageTitle>

      <div className="mb-6 flex flex-wrap items-end gap-3 rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
        <div>
          <label
            htmlFor="meta"
            className="mb-1 block text-xs uppercase tracking-wide text-zinc-500 dark:text-zinc-400"
          >
            Meta de média anual
          </label>
          <Input
            id="meta"
            type="number"
            min={0}
            max={10}
            step={0.1}
            value={meta}
            onChange={(e) => atualizarMeta(parseFloat(e.target.value) || 0)}
            className="w-24"
          />
        </div>
        <form
          onSubmit={handleSubmit(addMateria)}
          className="flex-1"
          noValidate
        >
          <label
            htmlFor="materia"
            className="mb-1 block text-xs uppercase tracking-wide text-zinc-500 dark:text-zinc-400"
          >
            Adicionar matéria
          </label>
          <div className="flex gap-2">
            <Input
              id="materia"
              placeholder="Ex: Matemática"
              invalid={!!errors.nome}
              className="flex-1"
              {...register("nome")}
            />
            <Button type="submit">Adicionar</Button>
          </div>
          <div className="mt-1">
            <FieldError message={errors.nome?.message} />
          </div>
        </form>
      </div>

      <AnimatePresence>
        {temNotas && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="mb-6 overflow-hidden"
          >
            <NotasChart materias={materias} meta={meta} />
          </motion.div>
        )}
      </AnimatePresence>

      {materias.length === 0 ? (
        <p className="text-sm text-zinc-500">Nenhuma matéria cadastrada ainda.</p>
      ) : (
        <div className="space-y-3">
          <AnimatePresence initial={false}>
            {materias.map((m, mi) => {
              const { mediaAtual, restantes, status } = projetar(m, meta);
              return (
                <motion.div
                  key={m.nome}
                  layout
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  transition={{ duration: 0.18 }}
                  className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="font-semibold">{m.nome}</h3>
                    <button
                      onClick={() => removerMateria(mi)}
                      className="text-xs text-zinc-500 transition hover:text-red-500 dark:hover:text-red-400"
                    >
                      remover
                    </button>
                  </div>
                  <div className="mb-3 grid grid-cols-4 gap-2">
                    {m.notas.map((n, bi) => (
                      <div key={bi}>
                        <label className="mb-1 block text-xs text-zinc-500">
                          B{bi + 1}
                        </label>
                        <Input
                          type="number"
                          min={0}
                          max={10}
                          step={0.1}
                          value={n ?? ""}
                          onChange={(e) => updateNota(mi, bi, e.target.value)}
                          className="w-full"
                        />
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
                    <span className={`font-medium ${status.cor}`}>{status.texto}</span>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </motion.div>
  );
}
