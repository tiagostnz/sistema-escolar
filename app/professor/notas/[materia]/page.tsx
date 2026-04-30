import { notFound } from "next/navigation";
import { getSession } from "@/lib/session";
import { findUser, listAlunos } from "@/lib/users";
import { readNotas, TOTAL_BIMESTRES } from "@/lib/notas";
import { listarMaterias } from "@/lib/materias";
import PageTitle from "@/components/ui/PageTitle";
import TabelaNotas, { type LinhaAluno } from "./TabelaNotas";

export default async function MateriaNotasPage({
  params,
}: {
  params: Promise<{ materia: string }>;
}) {
  const { materia: materiaRaw } = await params;
  const materia = decodeURIComponent(materiaRaw);

  const session = await getSession();
  if (!session) return null;

  if (session.tipo === "admin") {
    const todas = await listarMaterias();
    if (!todas.includes(materia)) notFound();
  } else {
    const user = await findUser(session.matricula);
    if (!user || !user.materias?.includes(materia)) {
      notFound();
    }
  }

  const [alunos, db] = await Promise.all([listAlunos(), readNotas()]);

  const linhas: LinhaAluno[] = alunos
    .map((a) => {
      const dados = db[a.matricula]?.[materia];
      return {
        matricula: a.matricula,
        nome: a.nome,
        notas: dados?.notas ?? Array(TOTAL_BIMESTRES).fill(null),
        mediaAprovacao: dados?.mediaAprovacao ?? 6,
      };
    })
    .sort((a, b) => a.nome.localeCompare(b.nome));

  return (
    <>
      <PageTitle>{materia}</PageTitle>
      <p className="mb-4 text-sm text-zinc-500 dark:text-zinc-400">
        Edite as notas direto na tabela. Cada célula é salva automaticamente quando você sai dela.
      </p>
      <TabelaNotas materia={materia} linhas={linhas} />
    </>
  );
}
