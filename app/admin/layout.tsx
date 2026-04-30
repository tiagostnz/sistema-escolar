import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { listarMaterias } from "@/lib/materias";
import ProfessorNav from "@/components/professor/ProfessorNav";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session) redirect("/");
  if (session.tipo !== "admin") redirect("/");

  const materias = await listarMaterias();

  return (
    <div className="flex flex-1">
      <ProfessorNav
        nome={session.nome}
        matricula={session.matricula}
        materias={materias}
        tipo="admin"
      />
      <main className="flex-1 p-8">{children}</main>
    </div>
  );
}
