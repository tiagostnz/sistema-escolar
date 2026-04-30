"use server";
import { redirect } from "next/navigation";
import {
  LoginSchema,
  CadastroSchema,
  type ActionResult,
  type LoginInput,
  type CadastroInput,
} from "@/lib/definitions";
import { createSession, deleteSession } from "@/lib/session";
import { readUsers, writeUsers, hashSenha } from "@/lib/users";

export async function login(input: LoginInput): Promise<ActionResult> {
  const parsed = LoginSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  }
  const users = await readUsers();
  const user = users.find((u) => u.matricula === parsed.data.matricula);
  const senhaHash = await hashSenha(parsed.data.senha);
  if (!user || user.senhaHash !== senhaHash) {
    return { ok: false, error: "Matrícula ou senha inválida" };
  }
  await createSession(user.matricula, user.nome, user.tipo);
  return { ok: true, tipo: user.tipo };
}

export async function cadastrar(input: CadastroInput): Promise<ActionResult> {
  const parsed = CadastroSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  }
  const users = await readUsers();
  if (users.some((u) => u.matricula === parsed.data.matricula)) {
    return { ok: false, error: "Matrícula já cadastrada" };
  }
  const senhaHash = await hashSenha(parsed.data.senha);
  users.push({
    matricula: parsed.data.matricula,
    nome: parsed.data.nome,
    senhaHash,
    tipo: "aluno",
  });
  await writeUsers(users);
  await createSession(parsed.data.matricula, parsed.data.nome, "aluno");
  return { ok: true, tipo: "aluno" };
}

export async function logout() {
  await deleteSession();
  redirect("/");
}
