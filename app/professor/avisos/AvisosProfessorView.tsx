"use client";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "sonner";
import { z } from "zod";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import FieldError from "@/components/ui/FieldError";
import CalendarioMensal, {
  type AvisoView,
} from "@/components/calendario/CalendarioMensal";
import { criarAviso, atualizarAviso, apagarAviso } from "@/app/actions/avisos";

const FormSchema = z.object({
  materia: z.string().min(1, { error: "Selecione a matéria" }),
  tipo: z.enum(["prova", "trabalho"]),
  titulo: z.string().trim().min(1, { error: "Informe o título" }).max(120),
  descricao: z.string().trim().max(500).optional(),
  data: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, { error: "Selecione a data" }),
});
type FormInput = z.infer<typeof FormSchema>;

type ModoForm =
  | { tipo: "fechado" }
  | { tipo: "novo"; data?: string }
  | { tipo: "editar"; aviso: AvisoView };

export default function AvisosProfessorView({
  avisos,
  materias,
}: {
  avisos: AvisoView[];
  materias: string[];
}) {
  const [modo, setModo] = useState<ModoForm>({ tipo: "fechado" });
  const [pending, startTransition] = useTransition();

  const valoresIniciais: FormInput =
    modo.tipo === "editar"
      ? {
          materia: modo.aviso.materia,
          tipo: modo.aviso.tipo,
          titulo: modo.aviso.titulo,
          descricao: modo.aviso.descricao ?? "",
          data: modo.aviso.data,
        }
      : {
          materia: materias[0] ?? "",
          tipo: "prova",
          titulo: "",
          descricao: "",
          data: modo.tipo === "novo" && modo.data ? modo.data : "",
        };

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormInput>({
    resolver: zodResolver(FormSchema),
    values: valoresIniciais,
  });

  function fechar() {
    setModo({ tipo: "fechado" });
    reset();
  }

  function onSubmit(input: FormInput) {
    startTransition(async () => {
      const r =
        modo.tipo === "editar"
          ? await atualizarAviso({ id: modo.aviso.id, ...input })
          : await criarAviso(input);
      if (!r.ok) {
        toast.error(r.error);
        return;
      }
      toast.success(modo.tipo === "editar" ? "Aviso atualizado." : "Aviso publicado.");
      fechar();
    });
  }

  function remover() {
    if (modo.tipo !== "editar") return;
    const id = modo.aviso.id;
    startTransition(async () => {
      const r = await apagarAviso(id);
      if (!r.ok) {
        toast.error(r.error);
        return;
      }
      toast.success("Aviso removido.");
      fechar();
    });
  }

  return (
    <>
      <div className="mb-4 flex justify-end">
        <Button type="button" onClick={() => setModo({ tipo: "novo" })}>
          + Novo aviso
        </Button>
      </div>

      <CalendarioMensal
        avisos={avisos}
        onClickDia={(data) => setModo({ tipo: "novo", data })}
        onClickAviso={(aviso) => setModo({ tipo: "editar", aviso })}
      />

      <AnimatePresence>
        {modo.tipo !== "fechado" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
            onClick={fechar}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.15 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div className="mb-4 flex items-start justify-between gap-3">
                <h3 className="text-lg font-semibold">
                  {modo.tipo === "editar" ? "Editar aviso" : "Novo aviso"}
                </h3>
                <button
                  type="button"
                  onClick={fechar}
                  className="text-zinc-400 transition hover:text-zinc-700 dark:hover:text-zinc-200"
                  aria-label="Fechar"
                >
                  ×
                </button>
              </div>

              <form
                onSubmit={handleSubmit(onSubmit)}
                noValidate
                className="space-y-3"
              >
                <div>
                  <label className="mb-1 block text-xs uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                    Matéria
                  </label>
                  <select
                    {...register("materia")}
                    className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none transition focus:border-amber-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:focus:border-amber-400"
                  >
                    {materias.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                  <FieldError message={errors.materia?.message} />
                </div>

                <div>
                  <label className="mb-1 block text-xs uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                    Tipo
                  </label>
                  <select
                    {...register("tipo")}
                    className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none transition focus:border-amber-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:focus:border-amber-400"
                  >
                    <option value="prova">Prova</option>
                    <option value="trabalho">Trabalho</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                    Título
                  </label>
                  <Input
                    placeholder="Ex: P1 - integrais"
                    invalid={!!errors.titulo}
                    className="w-full"
                    {...register("titulo")}
                  />
                  <FieldError message={errors.titulo?.message} />
                </div>

                <div>
                  <label className="mb-1 block text-xs uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                    Data
                  </label>
                  <Input
                    type="date"
                    invalid={!!errors.data}
                    className="w-full"
                    {...register("data")}
                  />
                  <FieldError message={errors.data?.message} />
                </div>

                <div>
                  <label className="mb-1 block text-xs uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                    Descrição (opcional)
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Conteúdo, instruções, peso..."
                    {...register("descricao")}
                    className="w-full resize-y rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none transition focus:border-amber-500 focus:ring-1 focus:ring-amber-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:focus:border-amber-400 dark:focus:ring-amber-400"
                  />
                </div>

                <div className="flex items-center justify-between gap-2 pt-2">
                  {modo.tipo === "editar" ? (
                    <button
                      type="button"
                      onClick={remover}
                      disabled={pending}
                      className="text-sm text-red-600 transition hover:text-red-700 disabled:opacity-50 dark:text-red-400 dark:hover:text-red-300"
                    >
                      Remover
                    </button>
                  ) : (
                    <span />
                  )}
                  <div className="flex gap-2">
                    <Button type="button" variant="ghost" onClick={fechar}>
                      Cancelar
                    </Button>
                    <Button type="submit" loading={pending}>
                      {modo.tipo === "editar" ? "Salvar" : "Publicar"}
                    </Button>
                  </div>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
