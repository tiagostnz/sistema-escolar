import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import DashboardNav from "@/components/dashboard/DashboardNav";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session) redirect("/");
  if (session.tipo !== "aluno") redirect("/professor/notas");

  return (
    <div className="flex flex-1">
      <DashboardNav nome={session.nome} matricula={session.matricula} />
      <main className="flex-1 p-8">{children}</main>
    </div>
  );
}
