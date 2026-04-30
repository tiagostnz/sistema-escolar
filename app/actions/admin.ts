"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/session";
import {
  readUsers,
  writeUsers,
  hashSenha,
  proximaMatricula,
  type User,
} from "@/lib/users";
import { adicionarMateria, removerMateria } from "@/lib/materias";
import type { ActionResult } from "@/lib/definitions";

const NomeSchema = z.string().trim().min(2, { error: "Informe o nome" }).max(80);
const SenhaSchema = z.string().min(4, { error: "Senha deve ter ao menos 4 caracteres" });
const MateriasSchema = z.array(z.string().trim().min(1)).default([]);

const CriarProfessorSchema = z.object({
  nome: NomeSchema,
  senha: SenhaSchema,
  materias: MateriasSchema,
  novasMaterias: z.array(z.string().trim().min(1)).default([]),
});

const CriarAlunoSchema = z.object({
  nome: NomeSchema,
  senha: SenhaSchema,
});

const EditarProfessorSchema = z.object({
  matricula: z.string().regex(/^\d{6}$/),
  materias: MateriasSchema,
});

async function exigirAdmin() {
  const session = await getSession();
  if (!session || session.tipo !== "admin") return null;
  return session;
}

function revalidarTudo() {
  revalidatePath("/admin/usuarios");
  revalidatePath("/professor/notas");
  revalidatePath("/professor/avisos");
  revalidatePath("/dashboard/calendario");
}

export async function criarProfessor(
  input: z.infer<typeof CriarProfessorSchema>,
): Promise<ActionResult> {
  if (!(await exigirAdmin())) return { ok: false, error: "Não autorizado" };

  const parsed = CriarProfessorSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  }

  for (const nova of parsed.data.novasMaterias) {
    await adicionarMateria(nova);
  }
  const todasAsMaterias = Array.from(
    new Set([...parsed.data.materias, ...parsed.data.novasMaterias].map((m) => m.trim())),
  ).filter(Boolean);

  const matricula = await proximaMatricula("professor");
  const senhaHash = await hashSenha(parsed.data.senha);
  const novo: User = {
    matricula,
    nome: parsed.data.nome,
    senhaHash,
    tipo: "professor",
    materias: todasAsMaterias,
  };
  const users = await readUsers();
  users.push(novo);
  await writeUsers(users);

  revalidarTudo();
  return { ok: true };
}

export async function criarAluno(
  input: z.infer<typeof CriarAlunoSchema>,
): Promise<ActionResult> {
  if (!(await exigirAdmin())) return { ok: false, error: "Não autorizado" };

  const parsed = CriarAlunoSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  }
  const matricula = await proximaMatricula("aluno");
  const senhaHash = await hashSenha(parsed.data.senha);
  const users = await readUsers();
  users.push({
    matricula,
    nome: parsed.data.nome,
    senhaHash,
    tipo: "aluno",
  });
  await writeUsers(users);
  revalidarTudo();
  return { ok: true };
}

export async function editarMateriasProfessor(
  input: z.infer<typeof EditarProfessorSchema>,
): Promise<ActionResult> {
  if (!(await exigirAdmin())) return { ok: false, error: "Não autorizado" };

  const parsed = EditarProfessorSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  }
  const users = await readUsers();
  const idx = users.findIndex(
    (u) => u.matricula === parsed.data.matricula && u.tipo === "professor",
  );
  if (idx === -1) return { ok: false, error: "Professor não encontrado" };
  users[idx] = { ...users[idx], materias: parsed.data.materias };
  await writeUsers(users);
  revalidarTudo();
  return { ok: true };
}

export async function removerUsuario(matricula: string): Promise<ActionResult> {
  const session = await exigirAdmin();
  if (!session) return { ok: false, error: "Não autorizado" };
  if (matricula === session.matricula) {
    return { ok: false, error: "Você não pode remover o próprio admin" };
  }
  const users = await readUsers();
  const filtrado = users.filter((u) => u.matricula !== matricula);
  if (filtrado.length === users.length) {
    return { ok: false, error: "Usuário não encontrado" };
  }
  await writeUsers(filtrado);
  revalidarTudo();
  return { ok: true };
}

export async function criarMateria(nome: string): Promise<ActionResult> {
  if (!(await exigirAdmin())) return { ok: false, error: "Não autorizado" };
  const limpo = nome.trim();
  if (!limpo) return { ok: false, error: "Nome da matéria não pode ser vazio" };
  const ok = await adicionarMateria(limpo);
  if (!ok) return { ok: false, error: "Matéria já existe" };
  revalidarTudo();
  return { ok: true };
}

export async function apagarMateria(nome: string): Promise<ActionResult> {
  if (!(await exigirAdmin())) return { ok: false, error: "Não autorizado" };
  const ok = await removerMateria(nome);
  if (!ok) return { ok: false, error: "Matéria não encontrada" };
  revalidarTudo();
  return { ok: true };
}
