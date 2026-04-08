"use client";
import { useState } from "react";

type Nota = { materia: string; valor: number };

export default function NotasPage() {
  const [notas, setNotas] = useState<Nota[]>([]);
  const [materia, setMateria] = useState("");
  const [valorNota, setValorNota] = useState("");

  function addNota() {
    const v = parseFloat(valorNota);
    if (!materia.trim() || isNaN(v) || v < 0 || v > 10) return;
    setNotas([...notas, { materia, valor: v }]);
    setMateria("");
    setValorNota("");
  }

  return (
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
                <td
                  className={`p-2 font-bold ${
                    n.valor >= 7 ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {n.valor >= 7 ? "Aprovado" : "Reprovado"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
