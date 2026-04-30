"use client";
import { useState, useTransition, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { motion, AnimatePresence } from "motion/react";
import { z } from "zod";
import Button from "@/components/ui/Button";
import FieldError from "@/components/ui/FieldError";
import {
  criarAnotacao,
  atualizarAnotacao,
  apagarAnotacao,
} from "@/app/actions/anotacoes";

type Anotacao = {
  id: string;
  texto: string;
  criadoEm: number;
  atualizadoEm: number;
};
type AnotacoesPorMateria = Record<string, Anotacao[]>;

const AnotacaoSchema = z.object({
  texto: z.string().trim().min(1, { error: "Escreva algo na anotação" }),
});
type AnotacaoForm = z.infer<typeof AnotacaoSchema>;

function formatarData(ts: number) {
  return new Date(ts).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AnotacoesClient({
  materias,
  anotacoes,
}: {
  materias: string[];
  anotacoes: AnotacoesPorMateria;
}) {
  const [materiaAtiva, setMateriaAtiva] = useState<string>(materias[0]);
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [textoEdit, setTextoEdit] = useState("");
  const [pending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AnotacaoForm>({ resolver: zodResolver(AnotacaoSchema) });

  const lista = useMemo(() => {
    const arr = anotacoes[materiaAtiva] ?? [];
    return [...arr].sort((a, b) => b.atualizadoEm - a.atualizadoEm);
  }, [anotacoes, materiaAtiva]);

  function adicionar({ texto }: AnotacaoForm) {
    startTransition(async () => {
      const r = await criarAnotacao({ materia: materiaAtiva, texto: texto.trim() });
      if (!r.ok) {
        toast.error(r.error);
        return;
      }
      toast.success("Anotação salva.");
      reset();
    });
  }

  function iniciarEdicao(a: Anotacao) {
    setEditandoId(a.id);
    setTextoEdit(a.texto);
  }

  function cancelarEdicao() {
    setEditandoId(null);
    setTextoEdit("");
  }

  function salvarEdicao(id: string) {
    const limpo = textoEdit.trim();
    if (!limpo) {
      toast.error("A anotação não pode ficar vazia.");
      return;
    }
    startTransition(async () => {
      const r = await atualizarAnotacao({ materia: materiaAtiva, id, texto: limpo });
      if (!r.ok) {
        toast.error(r.error);
        return;
      }
      toast.success("Anotação atualizada.");
      cancelarEdicao();
    });
  }

  function remover(id: string) {
    startTransition(async () => {
      const r = await apagarAnotacao({ materia: materiaAtiva, id });
      if (!r.ok) {
        toast.error(r.error);
        return;
      }
      if (editandoId === id) cancelarEdicao();
      toast.success("Anotação removida.");
    });
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
    >
      <div className="mb-6 flex flex-wrap gap-2">
        {materias.map((m) => {
          const ativa = m === materiaAtiva;
          const total = anotacoes[m]?.length ?? 0;
          return (
            <button
              key={m}
              type="button"
              onClick={() => {
                setMateriaAtiva(m);
                cancelarEdicao();
                reset();
              }}
              className={`relative rounded-md border px-3 py-1.5 text-sm transition ${
                ativa
                  ? "border-amber-500 bg-amber-500/10 text-amber-700 dark:border-amber-400 dark:text-amber-300"
                  : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800"
              }`}
            >
              {m}
              {total > 0 && (
                <span
                  className={`ml-2 rounded-full px-1.5 py-0.5 text-xs ${
                    ativa
                      ? "bg-amber-500 text-zinc-950 dark:bg-amber-400"
                      : "bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                  }`}
                >
                  {total}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <form
        onSubmit={handleSubmit(adicionar)}
        noValidate
        className="mb-6 rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
      >
        <label
          htmlFor="nova-anotacao"
          className="mb-1 block text-xs uppercase tracking-wide text-zinc-500 dark:text-zinc-400"
        >
          Nova anotação em {materiaAtiva}
        </label>
        <textarea
          id="nova-anotacao"
          rows={3}
          placeholder="Resumo da aula, fórmula, dúvida..."
          aria-invalid={!!errors.texto || undefined}
          className={`w-full resize-y rounded-md border px-3 py-2 text-sm outline-none transition placeholder:text-zinc-400 dark:placeholder:text-zinc-500 ${
            errors.texto
              ? "border-red-500 bg-white text-zinc-900 focus:border-red-500 focus:ring-1 focus:ring-red-500 dark:bg-zinc-800 dark:text-zinc-100"
              : "border-zinc-300 bg-white text-zinc-900 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:focus:border-amber-400 dark:focus:ring-amber-400"
          }`}
          {...register("texto")}
        />
        <div className="mt-2 flex items-center justify-between gap-2">
          <FieldError message={errors.texto?.message} />
          <Button type="submit" loading={pending}>Adicionar</Button>
        </div>
      </form>

      {lista.length === 0 ? (
        <p className="text-sm text-zinc-500">Nenhuma anotação em {materiaAtiva} ainda.</p>
      ) : (
        <div className="space-y-3">
          <AnimatePresence initial={false}>
            {lista.map((a) => {
              const emEdicao = editandoId === a.id;
              const editado = a.atualizadoEm !== a.criadoEm;
              return (
                <motion.div
                  key={a.id}
                  layout
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  transition={{ duration: 0.18 }}
                  className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
                >
                  {emEdicao ? (
                    <div>
                      <textarea
                        value={textoEdit}
                        onChange={(e) => setTextoEdit(e.target.value)}
                        rows={3}
                        className="w-full resize-y rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none transition focus:border-amber-500 focus:ring-1 focus:ring-amber-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:focus:border-amber-400 dark:focus:ring-amber-400"
                      />
                      <div className="mt-2 flex justify-end gap-2">
                        <Button type="button" variant="ghost" onClick={cancelarEdicao}>
                          Cancelar
                        </Button>
                        <Button type="button" loading={pending} onClick={() => salvarEdicao(a.id)}>
                          Salvar
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <p className="whitespace-pre-wrap text-sm text-zinc-800 dark:text-zinc-200">
                        {a.texto}
                      </p>
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500">
                        <span>
                          {formatarData(a.criadoEm)}
                          {editado && ` · editada ${formatarData(a.atualizadoEm)}`}
                        </span>
                        <div className="flex gap-3">
                          <button
                            type="button"
                            onClick={() => iniciarEdicao(a)}
                            className="transition hover:text-amber-600 dark:hover:text-amber-400"
                          >
                            editar
                          </button>
                          <button
                            type="button"
                            onClick={() => remover(a.id)}
                            className="transition hover:text-red-500 dark:hover:text-red-400"
                          >
                            remover
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </motion.div>
  );
}
