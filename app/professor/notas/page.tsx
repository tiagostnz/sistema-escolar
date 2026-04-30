import Link from "next/link";
import { getSession } from "@/lib/session";
import { findUser, listAlunos } from "@/lib/users";
import { readNotas } from "@/lib/notas";
import { listarMaterias } from "@/lib/materias";
import PageTitle from "@/components/ui/PageTitle";

export default async function ProfessorNotasPage() {
  const session = await getSession();
  if (!session) return null;

  const ehAdmin = session.tipo === "admin";
  const [alunos, db] = await Promise.all([listAlunos(), readNotas()]);
  const materias = ehAdmin
    ? await listarMaterias()
    : ((await findUser(session.matricula))?.materias ?? []);

  function totalLancado(materia: string) {
    let lancadas = 0;
    const possiveis = alunos.length * 4;
    for (const aluno of alunos) {
      const notas = db[aluno.matricula]?.[materia]?.notas ?? [];
      lancadas += notas.filter((n) => n !== null).length;
    }
    return { lancadas, possiveis };
  }

  return (
    <>
      <PageTitle>{ehAdmin ? "Todas as matérias" : "Minhas matérias"}</PageTitle>
      {materias.length === 0 ? (
        <p className="text-sm text-zinc-500">
          {ehAdmin
            ? "Nenhuma matéria cadastrada na escola."
            : "Você ainda não está vinculado a nenhuma matéria."}
        </p>
      ) : (
        <div className="space-y-3">
          {materias.map((m) => {
            const { lancadas, possiveis } = totalLancado(m);
            return (
              <Link
                key={m}
                href={`/professor/notas/${encodeURIComponent(m)}`}
                className="block rounded-lg border border-zinc-200 bg-white p-4 transition hover:border-amber-500 hover:bg-amber-50/40 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-amber-400 dark:hover:bg-amber-500/5"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">{m}</h3>
                  <span className="text-xs text-zinc-500">
                    {alunos.length} aluno(s) · {lancadas}/{possiveis} notas lançadas
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
}
