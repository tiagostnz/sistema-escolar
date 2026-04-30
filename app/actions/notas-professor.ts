"use server";
import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/session";
import { findUser } from "@/lib/users";
import { salvarNota, salvarMediaAprovacao, TOTAL_BIMESTRES } from "@/lib/notas";
import type { ActionResult } from "@/lib/definitions";

async function exigirProfessorDaMateria(materia: string) {
  const session = await getSession();
  if (!session) return null;
  if (session.tipo === "admin") return session;
  if (session.tipo !== "professor") return null;
  const user = await findUser(session.matricula);
  if (!user || !user.materias?.includes(materia)) return null;
  return session;
}

export async function lancarNota(input: {
  matriculaAluno: string;
  materia: string;
  bimestre: number;
  valor: number | null;
}): Promise<ActionResult> {
  const sessao = await exigirProfessorDaMateria(input.materia);
  if (!sessao) return { ok: false, error: "Não autorizado para essa matéria" };

  if (!Number.isInteger(input.bimestre) || input.bimestre < 0 || input.bimestre >= TOTAL_BIMESTRES) {
    return { ok: false, error: "Bimestre inválido" };
  }
  const aluno = await findUser(input.matriculaAluno);
  if (!aluno || aluno.tipo !== "aluno") {
    return { ok: false, error: "Aluno não encontrado" };
  }
  let valor: number | null = input.valor;
  if (valor !== null) {
    if (typeof valor !== "number" || isNaN(valor)) {
      return { ok: false, error: "Nota inválida" };
    }
    valor = Math.max(0, Math.min(10, valor));
  }
  await salvarNota({
    matricula: input.matriculaAluno,
    materia: input.materia,
    bimestre: input.bimestre,
    valor,
  });
  revalidatePath(`/professor/notas/${encodeURIComponent(input.materia)}`);
  revalidatePath("/dashboard/notas");
  return { ok: true };
}

export async function definirMediaAprovacao(input: {
  matriculaAluno: string;
  materia: string;
  mediaAprovacao: number;
}): Promise<ActionResult> {
  const sessao = await exigirProfessorDaMateria(input.materia);
  if (!sessao) return { ok: false, error: "Não autorizado para essa matéria" };

  const aluno = await findUser(input.matriculaAluno);
  if (!aluno || aluno.tipo !== "aluno") {
    return { ok: false, error: "Aluno não encontrado" };
  }
  if (
    typeof input.mediaAprovacao !== "number" ||
    isNaN(input.mediaAprovacao) ||
    input.mediaAprovacao < 0 ||
    input.mediaAprovacao > 10
  ) {
    return { ok: false, error: "Média inválida" };
  }
  await salvarMediaAprovacao({
    matricula: input.matriculaAluno,
    materia: input.materia,
    mediaAprovacao: input.mediaAprovacao,
  });
  revalidatePath(`/professor/notas/${encodeURIComponent(input.materia)}`);
  revalidatePath("/dashboard/notas");
  return { ok: true };
}
