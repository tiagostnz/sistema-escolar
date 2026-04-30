"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/session";
import { findUser } from "@/lib/users";
import {
  adicionarAviso,
  editarAviso,
  removerAviso,
} from "@/lib/avisos";
import type { ActionResult } from "@/lib/definitions";

const TipoSchema = z.enum(["prova", "trabalho"]);
const DataSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, { error: "Data inválida (use AAAA-MM-DD)" });
const TituloSchema = z.string().trim().min(1, { error: "Informe o título" }).max(120);
const DescricaoSchema = z.string().trim().max(500).optional();
const MateriaSchema = z.string().trim().min(1);

const CriarSchema = z.object({
  materia: MateriaSchema,
  tipo: TipoSchema,
  titulo: TituloSchema,
  descricao: DescricaoSchema,
  data: DataSchema,
});

const EditarSchema = z.object({
  id: z.string().min(1),
  materia: MateriaSchema,
  tipo: TipoSchema,
  titulo: TituloSchema,
  descricao: DescricaoSchema,
  data: DataSchema,
});

type Autor =
  | { tipo: "admin"; matricula: string }
  | { tipo: "professor"; matricula: string; materias: string[] };

async function exigirProfessorOuAdmin(): Promise<Autor | null> {
  const session = await getSession();
  if (!session) return null;
  if (session.tipo === "admin") {
    return { matricula: session.matricula, tipo: "admin" };
  }
  if (session.tipo !== "professor") return null;
  const user = await findUser(session.matricula);
  if (!user) return null;
  return {
    matricula: user.matricula,
    tipo: "professor",
    materias: user.materias ?? [],
  };
}

function podeMaterialDoAutor(autor: Autor, materia: string): boolean {
  return autor.tipo === "admin" || autor.materias.includes(materia);
}

export async function criarAviso(input: z.infer<typeof CriarSchema>): Promise<ActionResult> {
  const autor = await exigirProfessorOuAdmin();
  if (!autor) return { ok: false, error: "Não autorizado" };

  const parsed = CriarSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  }
  if (!podeMaterialDoAutor(autor, parsed.data.materia)) {
    return { ok: false, error: "Você não leciona essa matéria" };
  }
  await adicionarAviso({
    materia: parsed.data.materia,
    professor: autor.matricula,
    tipo: parsed.data.tipo,
    titulo: parsed.data.titulo,
    descricao: parsed.data.descricao || undefined,
    data: parsed.data.data,
  });
  revalidatePath("/professor/avisos");
  revalidatePath("/dashboard/avisos");
  return { ok: true };
}

export async function atualizarAviso(input: z.infer<typeof EditarSchema>): Promise<ActionResult> {
  const autor = await exigirProfessorOuAdmin();
  if (!autor) return { ok: false, error: "Não autorizado" };

  const parsed = EditarSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  }
  if (!podeMaterialDoAutor(autor, parsed.data.materia)) {
    return { ok: false, error: "Você não leciona essa matéria" };
  }
  const ok = await editarAviso({
    id: parsed.data.id,
    professor: autor.tipo === "admin" ? undefined : autor.matricula,
    patch: {
      materia: parsed.data.materia,
      tipo: parsed.data.tipo,
      titulo: parsed.data.titulo,
      descricao: parsed.data.descricao || undefined,
      data: parsed.data.data,
    },
  });
  if (!ok) return { ok: false, error: "Aviso não encontrado" };
  revalidatePath("/professor/avisos");
  revalidatePath("/dashboard/avisos");
  return { ok: true };
}

export async function apagarAviso(id: string): Promise<ActionResult> {
  const autor = await exigirProfessorOuAdmin();
  if (!autor) return { ok: false, error: "Não autorizado" };

  const ok = await removerAviso(
    id,
    autor.tipo === "admin" ? undefined : autor.matricula,
  );
  if (!ok) return { ok: false, error: "Aviso não encontrado" };
  revalidatePath("/professor/avisos");
  revalidatePath("/dashboard/avisos");
  return { ok: true };
}
