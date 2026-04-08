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
      <h2 className="mb-4 text-lg font-bold">Calendário de Aulas</h2>
      <div className="grid gap-3">
        {calendario.map((d, i) => (
          <div key={i} className="rounded border p-3">
            <strong>{d.dia}</strong>
            <ul className="ml-4 mt-1 list-disc text-sm">
              {d.aulas.map((a, j) => (
                <li key={j}>{a}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
