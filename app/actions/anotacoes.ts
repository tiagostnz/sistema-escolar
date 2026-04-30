"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/session";
import {
  adicionarAnotacao,
  editarAnotacao,
  removerAnotacao,
} from "@/lib/anotacoes";
import type { ActionResult } from "@/lib/definitions";

const TextoSchema = z.string().trim().min(1, { error: "Escreva algo na anotação" });
const MateriaSchema = z.string().trim().min(1);
const IdSchema = z.string().min(1);

async function exigirAluno() {
  const session = await getSession();
  if (!session || session.tipo !== "aluno") {
    return null;
  }
  return session;
}

export async function criarAnotacao(input: {
  materia: string;
  texto: string;
}): Promise<ActionResult> {
  const session = await exigirAluno();
  if (!session) return { ok: false, error: "Não autorizado" };

  const materia = MateriaSchema.safeParse(input.materia);
  const texto = TextoSchema.safeParse(input.texto);
  if (!materia.success || !texto.success) {
    return { ok: false, error: "Dados inválidos" };
  }
  await adicionarAnotacao({
    matricula: session.matricula,
    materia: materia.data,
    texto: texto.data,
  });
  revalidatePath("/dashboard/anotacoes");
  return { ok: true };
}

export async function atualizarAnotacao(input: {
  materia: string;
  id: string;
  texto: string;
}): Promise<ActionResult> {
  const session = await exigirAluno();
  if (!session) return { ok: false, error: "Não autorizado" };

  const materia = MateriaSchema.safeParse(input.materia);
  const id = IdSchema.safeParse(input.id);
  const texto = TextoSchema.safeParse(input.texto);
  if (!materia.success || !id.success || !texto.success) {
    return { ok: false, error: "Dados inválidos" };
  }
  await editarAnotacao({
    matricula: session.matricula,
    materia: materia.data,
    id: id.data,
    texto: texto.data,
  });
  revalidatePath("/dashboard/anotacoes");
  return { ok: true };
}

export async function apagarAnotacao(input: {
  materia: string;
  id: string;
}): Promise<ActionResult> {
  const session = await exigirAluno();
  if (!session) return { ok: false, error: "Não autorizado" };

  const materia = MateriaSchema.safeParse(input.materia);
  const id = IdSchema.safeParse(input.id);
  if (!materia.success || !id.success) {
    return { ok: false, error: "Dados inválidos" };
  }
  await removerAnotacao({
    matricula: session.matricula,
    materia: materia.data,
    id: id.data,
  });
  revalidatePath("/dashboard/anotacoes");
  return { ok: true };
}
