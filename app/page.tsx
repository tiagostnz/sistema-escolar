"use client";
import { useState } from "react";

const professores = [
  { nome: "Prof. Ana Silva", materia: "Matemática" },
  { nome: "Prof. Carlos Lima", materia: "Português" },
  { nome: "Prof. Beatriz Souza", materia: "História" },
  { nome: "Prof. Diego Rocha", materia: "Física" },
];

const calendario = [
  { dia: "Segunda", aulas: ["Matemática 08:00", "Português 10:00"] },
  { dia: "Terça", aulas: ["História 08:00", "Física 10:00"] },
  { dia: "Quarta", aulas: ["Matemática 08:00", "História 10:00"] },
  { dia: "Quinta", aulas: ["Português 08:00", "Física 10:00"] },
  { dia: "Sexta", aulas: ["Matemática 08:00", "Português 10:00"] },
];

type Nota = { materia: string; valor: number };
type Pagina = "notas" | "professores" | "calendario";

export default function Home() {
  const [logado, setLogado] = useState(false);
  const [matricula, setMatricula] = useState("");
  const [nome, setNome] = useState("");
  const [erro, setErro] = useState("");
  const [pagina, setPagina] = useState<Pagina>("notas");
  const [notas, setNotas] = useState<Nota[]>([]);
  const [materia, setMateria] = useState("");
  const [valorNota, setValorNota] = useState("");

  function login() {
    if (!/^\d{6}$/.test(matricula)) {
      setErro("Matrícula deve ter 6 números");
      return;
    }
    if (!nome.trim()) {
      setErro("Informe seu nome");
      return;
    }
    setErro("");
    setLogado(true);
  }

  function addNota() {
    const v = parseFloat(valorNota);
    if (!materia.trim() || isNaN(v) || v < 0 || v > 10) return;
    setNotas([...notas, { materia, valor: v }]);
    setMateria("");
    setValorNota("");
  }

  if (!logado) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-100">
        <div className="w-80 rounded-lg bg-white p-6 shadow">
          <h1 className="mb-4 text-xl font-bold">Login do Aluno</h1>
          <input
            placeholder="Matrícula (6 dígitos)"
            value={matricula}
            onChange={(e) => setMatricula(e.target.value)}
            maxLength={6}
            className="mb-3 w-full rounded border p-2"
          />
          <input
            placeholder="Nome do aluno"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            className="mb-3 w-full rounded border p-2"
          />
          {erro && <p className="mb-2 text-sm text-red-500">{erro}</p>}
          <button
            onClick={login}
            className="w-full rounded bg-blue-600 p-2 text-white hover:bg-blue-700"
          >
            Entrar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <nav className="w-48 bg-zinc-800 p-4 text-white">
        <p className="mb-4 text-sm">Olá, {nome}</p>
        <p className="mb-4 text-xs text-zinc-400">Mat: {matricula}</p>
        {(["notas", "professores", "calendario"] as Pagina[]).map((p) => (
          <button
            key={p}
            onClick={() => setPagina(p)}
            className={`mb-2 block w-full rounded p-2 text-left text-sm ${
              pagina === p ? "bg-zinc-600" : "hover:bg-zinc-700"
            }`}
          >
            {p.charAt(0).toUpperCase() + p.slice(1)}
          </button>
        ))}
        <button
          onClick={() => setLogado(false)}
          className="mt-4 block w-full rounded p-2 text-left text-sm text-red-400 hover:bg-zinc-700"
        >
          Sair
        </button>
      </nav>

      {/* Conteúdo */}
      <main className="flex-1 p-6">
        {pagina === "notas" && (
          <div>
            <h2 className="mb-4 text-lg font-bold">Lançar Notas</h2>
            <div className="mb-4 flex gap-2">
              <input
                placeholder="Matéria"
                value={materia}
                onChange={(e) => setMateria(e.target.value)}
                className="rounded border p-2"
              />
              <input
                placeholder="Nota (0-10)"
                type="number"
                min={0}
                max={10}
                step={0.1}
                value={valorNota}
                onChange={(e) => setValorNota(e.target.value)}
                className="w-28 rounded border p-2"
              />
              <button
                onClick={addNota}
                className="rounded bg-blue-600 px-4 text-white hover:bg-blue-700"
              >
                Adicionar
              </button>
            </div>
            {notas.length > 0 && (
              <table className="w-full max-w-md border-collapse">
                <thead>
                  <tr className="border-b bg-zinc-100">
                    <th className="p-2 text-left">Matéria</th>
                    <th className="p-2 text-left">Nota</th>
                    <th className="p-2 text-left">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {notas.map((n, i) => (
                    <tr key={i} className="border-b">
                      <td className="p-2">{n.materia}</td>
                      <td className="p-2">{n.valor}</td>
                      <td className={`p-2 font-bold ${n.valor >= 7 ? "text-green-600" : "text-red-600"}`}>
                        {n.valor >= 7 ? "Aprovado" : "Reprovado"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {pagina === "professores" && (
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
        )}

        {pagina === "calendario" && (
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
        )}
      </main>
    </div>
  );
}
