import Card from "@/components/ui/Card";
import PageTitle from "@/components/ui/PageTitle";

const calendario = [
  { dia: "Segunda", aulas: ["Matemática 08:00", "Português 10:00"] },
  { dia: "Terça", aulas: ["História 08:00", "Física 10:00"] },
  { dia: "Quarta", aulas: ["Matemática 08:00", "História 10:00"] },
  { dia: "Quinta", aulas: ["Português 08:00", "Física 10:00"] },
  { dia: "Sexta", aulas: ["Matemática 08:00", "Português 10:00"] },
];

export default function CalendarioPage() {
  return (
    <div>
      <PageTitle>Calendário de Aulas</PageTitle>
      <div className="grid gap-3">
        {calendario.map((d, i) => (
          <Card key={i}>
            <strong>{d.dia}</strong>
            <ul className="ml-4 mt-1 list-disc text-sm">
              {d.aulas.map((a, j) => (
                <li key={j}>{a}</li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
    </div>
  );
}
