import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { findUser } from "@/lib/users";
import { listarMaterias } from "@/lib/materias";
import ProfessorNav from "@/components/professor/ProfessorNav";

export default async function ProfessorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session) redirect("/");
  if (session.tipo !== "professor" && session.tipo !== "admin") {
    redirect("/dashboard/notas");
  }

  const ehAdmin = session.tipo === "admin";
  const user = ehAdmin ? null : await findUser(session.matricula);
  const materias = ehAdmin ? await listarMaterias() : (user?.materias ?? []);

  return (
    <div className="flex flex-1">
      <ProfessorNav
        nome={session.nome}
        matricula={session.matricula}
        materias={materias}
        tipo={session.tipo}
      />
      <main className="flex-1 p-8">{children}</main>
    </div>
  );
}
