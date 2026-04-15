"use client";
import { useState } from "react";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import PageTitle from "@/components/ui/PageTitle";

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
      <PageTitle>Lançar Notas</PageTitle>
      <div className="mb-4 flex gap-2">
        <Input
          placeholder="Matéria"
          value={materia}
          onChange={(e) => setMateria(e.target.value)}
        />
        <Input
          placeholder="Nota (0-10)"
          type="number"
          min={0}
          max={10}
          step={0.1}
          value={valorNota}
          onChange={(e) => setValorNota(e.target.value)}
          className="w-28"
        />
        <Button onClick={addNota} className="px-4">
          Adicionar
        </Button>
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
