import Card from "@/components/ui/Card";
import PageTitle from "@/components/ui/PageTitle";

const professores = [
  { nome: "Prof. Ana Silva", materia: "Matemática" },
  { nome: "Prof. Carlos Lima", materia: "Português" },
  { nome: "Prof. Beatriz Souza", materia: "História" },
  { nome: "Prof. Diego Rocha", materia: "Física" },
];

export default function ProfessoresPage() {
  return (
    <div>
      <PageTitle>Professores</PageTitle>
      <div className="space-y-2">
        {professores.map((p, i) => (
          <Card key={i}>
            <strong>{p.nome}</strong> — {p.materia}
          </Card>
        ))}
      </div>
    </div>
  );
}
