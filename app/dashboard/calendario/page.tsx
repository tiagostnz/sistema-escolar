import { listProfessores } from "@/lib/users";
import PageTitle from "@/components/ui/PageTitle";
import CalendarioClient, { type Dia, type ProfessorView } from "./CalendarioClient";

const calendario: Dia[] = [
  {
    dia: "Segunda",
    aulas: [
      { materia: "Matemática", horario: "08:00" },
      { materia: "Português", horario: "09:00" },
      { materia: "Física", horario: "10:00" },
      { materia: "Biologia", horario: "11:00" },
    ],
  },
  {
    dia: "Terça",
    aulas: [
      { materia: "História", horario: "08:00" },
      { materia: "Física", horario: "09:00" },
      { materia: "Matemática", horario: "10:00" },
      { materia: "Inglês", horario: "11:00" },
    ],
  },
  {
    dia: "Quarta",
    aulas: [
      { materia: "Matemática", horario: "08:00" },
      { materia: "História", horario: "09:00" },
      { materia: "Química", horario: "10:00" },
      { materia: "Português", horario: "11:00" },
    ],
  },
  {
    dia: "Quinta",
    aulas: [
      { materia: "Português", horario: "08:00" },
      { materia: "Física", horario: "09:00" },
      { materia: "Geografia", horario: "10:00" },
      { materia: "Biologia", horario: "11:00" },
    ],
  },
  {
    dia: "Sexta",
    aulas: [
      { materia: "Matemática", horario: "08:00" },
      { materia: "Português", horario: "09:00" },
      { materia: "Inglês", horario: "10:00" },
      { materia: "História", horario: "11:00" },
    ],
  },
];

export default async function CalendarioPage() {
  const profs = await listProfessores();

  const professores: ProfessorView[] = profs
    .map((p) => ({
      nome: p.nome,
      matricula: p.matricula,
      materias: [...(p.materias ?? [])].sort((a, b) => a.localeCompare(b)),
    }))
    .sort((a, b) => a.nome.localeCompare(b.nome));

  const profPorMateria = new Map<string, string>();
  for (const p of profs) {
    for (const m of p.materias ?? []) {
      if (!profPorMateria.has(m)) profPorMateria.set(m, p.nome);
    }
  }
  const mapa: Record<string, string> = Object.fromEntries(profPorMateria);

  return (
    <>
      <PageTitle>Aulas e Professores</PageTitle>
      <CalendarioClient
        professores={professores}
        calendario={calendario}
        professorPorMateria={mapa}
      />
    </>
  );
}
