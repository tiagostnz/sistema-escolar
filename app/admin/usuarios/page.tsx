import { readUsers } from "@/lib/users";
import { listarMaterias } from "@/lib/materias";
import PageTitle from "@/components/ui/PageTitle";
import UsuariosClient, { type UsuarioView } from "./UsuariosClient";

export default async function AdminUsuariosPage() {
  const [users, materias] = await Promise.all([readUsers(), listarMaterias()]);

  const view: UsuarioView[] = users.map((u) => ({
    matricula: u.matricula,
    nome: u.nome,
    tipo: u.tipo,
    materias: u.materias ?? [],
  }));

  return (
    <>
      <PageTitle>Usuários</PageTitle>
      <UsuariosClient usuarios={view} materias={materias} />
    </>
  );
}
