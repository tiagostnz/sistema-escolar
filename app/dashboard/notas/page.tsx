import { getSession } from "@/lib/session";
import { notasDoAluno } from "@/lib/notas";
import PageTitle from "@/components/ui/PageTitle";
import NotasView from "./NotasView";

export default async function NotasPage() {
  const session = await getSession();
  if (!session) return null;

  const materias = await notasDoAluno(session.matricula);
  const lista = Object.entries(materias)
    .map(([nome, dados]) => ({ nome, ...dados }))
    .sort((a, b) => a.nome.localeCompare(b.nome));

  return (
    <>
      <PageTitle>Notas e Projeção</PageTitle>
      {lista.length === 0 ? (
        <p className="text-sm text-zinc-500">
          Nenhuma matéria foi lançada pela escola ainda. Quando um professor
          lançar suas notas, elas aparecem aqui.
        </p>
      ) : (
        <NotasView materias={lista} />
      )}
    </>
  );
}
