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
import {
  criarProfessor,
  criarAluno,
  editarMateriasProfessor,
  removerUsuario,
} from "@/app/actions/admin";

export type UsuarioView = {
  matricula: string;
  nome: string;
  tipo: "aluno" | "professor" | "admin";
  materias: string[];
};

const ProfessorSchema = z.object({
  nome: z.string().trim().min(2, { error: "Informe o nome" }),
  senha: z.string().min(4, { error: "Senha mínima 4 caracteres" }),
});
type ProfessorForm = z.infer<typeof ProfessorSchema>;

const AlunoSchema = z.object({
  nome: z.string().trim().min(2, { error: "Informe o nome" }),
  senha: z.string().min(4, { error: "Senha mínima 4 caracteres" }),
});
type AlunoForm = z.infer<typeof AlunoSchema>;

export default function UsuariosClient({
  usuarios,
  materias,
}: {
  usuarios: UsuarioView[];
  materias: string[];
}) {
  const [aba, setAba] = useState<"professores" | "alunos">("professores");
  const [pending, startTransition] = useTransition();

  const [selecionadas, setSelecionadas] = useState<Set<string>>(new Set());
  const [novaMateria, setNovaMateria] = useState("");
  const [novasMaterias, setNovasMaterias] = useState<string[]>([]);

  const [editando, setEditando] = useState<UsuarioView | null>(null);
  const [editSelecionadas, setEditSelecionadas] = useState<Set<string>>(new Set());

  const profForm = useForm<ProfessorForm>({ resolver: zodResolver(ProfessorSchema) });
  const alunoForm = useForm<AlunoForm>({ resolver: zodResolver(AlunoSchema) });

  const professores = usuarios.filter((u) => u.tipo === "professor");
  const alunos = usuarios.filter((u) => u.tipo === "aluno");

  function toggle(set: Set<string>, m: string) {
    const next = new Set(set);
    if (next.has(m)) next.delete(m);
    else next.add(m);
    return next;
  }

  function adicionarNovaMateriaLocal() {
    const limpo = novaMateria.trim();
    if (!limpo) return;
    if (
      materias.some((m) => m.toLowerCase() === limpo.toLowerCase()) ||
      novasMaterias.some((m) => m.toLowerCase() === limpo.toLowerCase())
    ) {
      toast.error("Essa matéria já existe");
      return;
    }
    setNovasMaterias((arr) => [...arr, limpo]);
    setSelecionadas((s) => new Set(s).add(limpo));
    setNovaMateria("");
  }

  function onCriarProfessor(values: ProfessorForm) {
    startTransition(async () => {
      const r = await criarProfessor({
        nome: values.nome,
        senha: values.senha,
        materias: Array.from(selecionadas).filter((m) => !novasMaterias.includes(m)),
        novasMaterias,
      });
      if (!r.ok) {
        toast.error(r.error);
        return;
      }
      toast.success("Professor cadastrado.");
      profForm.reset();
      setSelecionadas(new Set());
      setNovasMaterias([]);
      setNovaMateria("");
    });
  }

  function onCriarAluno(values: AlunoForm) {
    startTransition(async () => {
      const r = await criarAluno(values);
      if (!r.ok) {
        toast.error(r.error);
        return;
      }
      toast.success("Aluno cadastrado.");
      alunoForm.reset();
    });
  }

  function abrirEdicao(u: UsuarioView) {
    setEditando(u);
    setEditSelecionadas(new Set(u.materias));
  }

  function salvarEdicao() {
    if (!editando) return;
    startTransition(async () => {
      const r = await editarMateriasProfessor({
        matricula: editando.matricula,
        materias: Array.from(editSelecionadas),
      });
      if (!r.ok) {
        toast.error(r.error);
        return;
      }
      toast.success("Matérias atualizadas.");
      setEditando(null);
    });
  }

  function remover(u: UsuarioView) {
    if (!confirm(`Remover ${u.nome} (${u.matricula})?`)) return;
    startTransition(async () => {
      const r = await removerUsuario(u.matricula);
      if (!r.ok) {
        toast.error(r.error);
        return;
      }
      toast.success("Usuário removido.");
    });
  }

  return (
    <div>
      <div className="mb-6 flex rounded-md border border-zinc-200 p-1 dark:border-zinc-800">
        {(["professores", "alunos"] as const).map((a) => (
          <button
            key={a}
            type="button"
            onClick={() => setAba(a)}
            className={`relative flex-1 rounded py-1.5 text-sm font-medium capitalize transition ${
              aba === a
                ? "text-zinc-950"
                : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
            }`}
          >
            {aba === a && (
              <motion.span
                layoutId="aba-pill"
                className="absolute inset-0 rounded bg-amber-400"
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
              />
            )}
            <span className="relative">{a}</span>
          </button>
        ))}
      </div>

      {aba === "professores" ? (
        <>
          <form
            onSubmit={profForm.handleSubmit(onCriarProfessor)}
            noValidate
            className="mb-8 rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
          >
            <h3 className="mb-3 font-semibold">Cadastrar professor</h3>
            <div className="mb-3 grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                  Nome
                </label>
                <Input
                  placeholder="Maria Souza"
                  invalid={!!profForm.formState.errors.nome}
                  className="w-full"
                  {...profForm.register("nome")}
                />
                <FieldError message={profForm.formState.errors.nome?.message} />
              </div>
              <div>
                <label className="mb-1 block text-xs uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                  Senha
                </label>
                <Input
                  type="password"
                  placeholder="ex: prof123"
                  invalid={!!profForm.formState.errors.senha}
                  className="w-full"
                  {...profForm.register("senha")}
                />
                <FieldError message={profForm.formState.errors.senha?.message} />
              </div>
            </div>

            <label className="mb-1 block text-xs uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              Matérias
            </label>
            <div className="mb-2 grid gap-1 sm:grid-cols-2">
              {[...materias, ...novasMaterias].sort((a, b) => a.localeCompare(b)).map((m) => (
                <label
                  key={m}
                  className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1 text-sm transition hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  <input
                    type="checkbox"
                    checked={selecionadas.has(m)}
                    onChange={() => setSelecionadas(toggle(selecionadas, m))}
                    className="h-4 w-4 accent-amber-500"
                  />
                  <span>{m}</span>
                  {novasMaterias.includes(m) && (
                    <span className="text-xs text-amber-600 dark:text-amber-400">(nova)</span>
                  )}
                </label>
              ))}
            </div>
            <div className="mb-3 flex items-center gap-2">
              <Input
                placeholder="+ adicionar matéria nova"
                value={novaMateria}
                onChange={(e) => setNovaMateria(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    adicionarNovaMateriaLocal();
                  }
                }}
                className="flex-1"
              />
              <Button type="button" variant="ghost" onClick={adicionarNovaMateriaLocal}>
                adicionar
              </Button>
            </div>

            <div className="flex justify-end">
              <Button type="submit" loading={pending}>
                Cadastrar professor
              </Button>
            </div>
          </form>

          <h3 className="mb-2 text-xs uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            Professores cadastrados ({professores.length})
          </h3>
          <div className="space-y-2">
            {professores.map((p) => (
              <div
                key={p.matricula}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900"
              >
                <div>
                  <div className="flex items-baseline gap-2">
                    <strong>{p.nome}</strong>
                    <span className="text-xs text-zinc-500">matrícula {p.matricula}</span>
                  </div>
                  <div className="mt-0.5 text-sm text-zinc-500 dark:text-zinc-400">
                    {p.materias.length > 0 ? p.materias.join(" · ") : "sem matérias"}
                  </div>
                </div>
                <div className="flex gap-3 text-sm">
                  <button
                    type="button"
                    onClick={() => abrirEdicao(p)}
                    className="text-amber-600 transition hover:underline dark:text-amber-400"
                  >
                    editar matérias
                  </button>
                  <button
                    type="button"
                    onClick={() => remover(p)}
                    className="text-red-600 transition hover:underline dark:text-red-400"
                  >
                    remover
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <>
          <form
            onSubmit={alunoForm.handleSubmit(onCriarAluno)}
            noValidate
            className="mb-8 rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
          >
            <h3 className="mb-3 font-semibold">Cadastrar aluno</h3>
            <div className="mb-3 grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                  Nome
                </label>
                <Input
                  placeholder="João Pereira"
                  invalid={!!alunoForm.formState.errors.nome}
                  className="w-full"
                  {...alunoForm.register("nome")}
                />
                <FieldError message={alunoForm.formState.errors.nome?.message} />
              </div>
              <div>
                <label className="mb-1 block text-xs uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                  Senha
                </label>
                <Input
                  type="password"
                  placeholder="ex: aluno123"
                  invalid={!!alunoForm.formState.errors.senha}
                  className="w-full"
                  {...alunoForm.register("senha")}
                />
                <FieldError message={alunoForm.formState.errors.senha?.message} />
              </div>
            </div>
            <div className="flex justify-end">
              <Button type="submit" loading={pending}>
                Cadastrar aluno
              </Button>
            </div>
          </form>

          <h3 className="mb-2 text-xs uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            Alunos cadastrados ({alunos.length})
          </h3>
          <div className="space-y-2">
            {alunos.map((a) => (
              <div
                key={a.matricula}
                className="flex items-center justify-between gap-3 rounded-lg border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900"
              >
                <div>
                  <strong>{a.nome}</strong>
                  <span className="ml-2 text-xs text-zinc-500">matrícula {a.matricula}</span>
                </div>
                <button
                  type="button"
                  onClick={() => remover(a)}
                  className="text-sm text-red-600 transition hover:underline dark:text-red-400"
                >
                  remover
                </button>
              </div>
            ))}
          </div>
        </>
      )}

      <AnimatePresence>
        {editando && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
            onClick={() => setEditando(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.15 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900"
            >
              <h3 className="mb-1 text-lg font-semibold">{editando.nome}</h3>
              <p className="mb-4 text-xs text-zinc-500">matrícula {editando.matricula}</p>
              <div className="mb-4 grid gap-1 sm:grid-cols-2">
                {materias.map((m) => (
                  <label
                    key={m}
                    className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1 text-sm transition hover:bg-zinc-100 dark:hover:bg-zinc-800"
                  >
                    <input
                      type="checkbox"
                      checked={editSelecionadas.has(m)}
                      onChange={() => setEditSelecionadas(toggle(editSelecionadas, m))}
                      className="h-4 w-4 accent-amber-500"
                    />
                    <span>{m}</span>
                  </label>
                ))}
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="ghost" onClick={() => setEditando(null)}>
                  Cancelar
                </Button>
                <Button type="button" loading={pending} onClick={salvarEdicao}>
                  Salvar
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
