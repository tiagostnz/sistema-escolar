import Link from "next/link";
import { getSession } from "@/lib/session";
import { notasDoAluno } from "@/lib/notas";
import { anotacoesDoAluno } from "@/lib/anotacoes";
import PageTitle from "@/components/ui/PageTitle";
import AnotacoesClient from "./AnotacoesClient";

export default async function AnotacoesPage() {
  const session = await getSession();
  if (!session) return null;

  const [notas, anotacoes] = await Promise.all([
    notasDoAluno(session.matricula),
    anotacoesDoAluno(session.matricula),
  ]);

  const materias = Object.keys(notas).sort((a, b) => a.localeCompare(b));

  if (materias.length === 0) {
    return (
      <>
        <PageTitle>Anotações</PageTitle>
        <div className="rounded-lg border border-dashed border-zinc-300 bg-white p-6 text-center text-sm text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400">
          Você ainda não tem matérias lançadas pela escola.{" "}
          <Link
            href="/dashboard/notas"
            className="font-medium text-amber-600 hover:underline dark:text-amber-400"
          >
            Ver notas
          </Link>
          .
        </div>
      </>
    );
  }

  return (
    <>
      <PageTitle>Anotações</PageTitle>
      <AnotacoesClient materias={materias} anotacoes={anotacoes} />
    </>
  );
}
