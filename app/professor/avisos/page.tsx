import { getSession } from "@/lib/session";
import { findUser, readUsers } from "@/lib/users";
import { avisosDoProfessor, avisosDasMaterias } from "@/lib/avisos";
import { listarMaterias } from "@/lib/materias";
import PageTitle from "@/components/ui/PageTitle";
import AvisosProfessorView from "./AvisosProfessorView";
import type { AvisoView } from "@/components/calendario/CalendarioMensal";

export default async function AvisosProfessorPage() {
  const session = await getSession();
  if (!session) return null;

  const ehAdmin = session.tipo === "admin";

  let materias: string[];
  let avisos;
  let users;

  if (ehAdmin) {
    [materias, users] = await Promise.all([listarMaterias(), readUsers()]);
    avisos = await avisosDasMaterias(materias);
  } else {
    const user = await findUser(session.matricula);
    materias = user?.materias ?? [];
    [avisos, users] = await Promise.all([
      avisosDoProfessor(session.matricula),
      readUsers(),
    ]);
  }

  const nomePorMatricula = new Map(users.map((u) => [u.matricula, u.nome]));

  const view: AvisoView[] = avisos.map((a) => ({
    id: a.id,
    materia: a.materia,
    professorNome: nomePorMatricula.get(a.professor) ?? "—",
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
          {ehAdmin
            ? "Nenhuma matéria cadastrada na escola."
            : "Você ainda não está vinculado a nenhuma matéria."}
        </p>
      ) : (
        <AvisosProfessorView avisos={view} materias={materias} />
      )}
    </>
  );
}
