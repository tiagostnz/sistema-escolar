import { getSession } from "@/lib/session";
import { notasDoAluno } from "@/lib/notas";
import { avisosDasMaterias } from "@/lib/avisos";
import { readUsers } from "@/lib/users";
import PageTitle from "@/components/ui/PageTitle";
import AvisosAlunoView from "./AvisosAlunoView";
import type { AvisoView } from "@/components/calendario/CalendarioMensal";

export default async function AvisosAlunoPage() {
  const session = await getSession();
  if (!session) return null;

  const [notas, users] = await Promise.all([
    notasDoAluno(session.matricula),
    readUsers(),
  ]);
  const materias = Object.keys(notas);
  const avisos = await avisosDasMaterias(materias);

  const nomePorMatricula = new Map(users.map((u) => [u.matricula, u.nome]));

  const view: AvisoView[] = avisos.map((a) => ({
    id: a.id,
    materia: a.materia,
    professorNome: nomePorMatricula.get(a.professor),
    tipo: a.tipo,
    titulo: a.titulo,
    descricao: a.descricao,
    data: a.data,
  }));

  return (
    <>
      <PageTitle>Avisos</PageTitle>
      {materias.length === 0 ? (
        <p className="text-sm text-zinc-500">
          Você ainda não tem matérias lançadas pela escola, então não há avisos pra mostrar.
        </p>
      ) : (
        <AvisosAlunoView avisos={view} />
      )}
    </>
  );
}
