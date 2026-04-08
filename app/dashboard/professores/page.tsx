const professores = [
  { nome: "Prof. Ana Silva", materia: "Matemática" },
  { nome: "Prof. Carlos Lima", materia: "Português" },
  { nome: "Prof. Beatriz Souza", materia: "História" },
  { nome: "Prof. Diego Rocha", materia: "Física" },
];

export default function ProfessoresPage() {
  return (
    <div>
      <h2 className="mb-4 text-lg font-bold">Professores</h2>
      <ul className="space-y-2">
        {professores.map((p, i) => (
          <li key={i} className="rounded border p-3">
            <strong>{p.nome}</strong> — {p.materia}
          </li>
        ))}
      </ul>
    </div>
  );
}
