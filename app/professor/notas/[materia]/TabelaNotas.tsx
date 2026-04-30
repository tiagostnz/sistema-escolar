"use client";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import Input from "@/components/ui/Input";
import { lancarNota, definirMediaAprovacao } from "@/app/actions/notas-professor";

export type LinhaAluno = {
  matricula: string;
  nome: string;
  notas: (number | null)[];
  mediaAprovacao: number;
};

const TOTAL_BIMESTRES = 4;

function valorPraInput(n: number | null): string {
  return n === null ? "" : String(n);
}

function parseNota(raw: string): number | null | "invalido" {
  const t = raw.trim();
  if (t === "") return null;
  const n = parseFloat(t.replace(",", "."));
  if (isNaN(n) || n < 0 || n > 10) return "invalido";
  return n;
}

export default function TabelaNotas({
  materia,
  linhas,
}: {
  materia: string;
  linhas: LinhaAluno[];
}) {
  const [estado, setEstado] = useState<LinhaAluno[]>(linhas);
  const [, startTransition] = useTransition();

  function setNotaLocal(matricula: string, bi: number, valor: number | null) {
    setEstado((prev) =>
      prev.map((l) =>
        l.matricula === matricula
          ? { ...l, notas: l.notas.map((n, i) => (i === bi ? valor : n)) }
          : l,
      ),
    );
  }

  function setMediaLocal(matricula: string, valor: number) {
    setEstado((prev) =>
      prev.map((l) => (l.matricula === matricula ? { ...l, mediaAprovacao: valor } : l)),
    );
  }

  function commitNota(matricula: string, bi: number, raw: string) {
    const v = parseNota(raw);
    if (v === "invalido") {
      toast.error("Nota deve ser entre 0 e 10");
      return;
    }
    setNotaLocal(matricula, bi, v);
    startTransition(async () => {
      const r = await lancarNota({
        matriculaAluno: matricula,
        materia,
        bimestre: bi,
        valor: v,
      });
      if (!r.ok) toast.error(r.error);
    });
  }

  function commitMedia(matricula: string, raw: string) {
    const t = raw.trim().replace(",", ".");
    const n = parseFloat(t);
    if (isNaN(n) || n < 0 || n > 10) {
      toast.error("Média de aprovação deve ser entre 0 e 10");
      return;
    }
    setMediaLocal(matricula, n);
    startTransition(async () => {
      const r = await definirMediaAprovacao({
        matriculaAluno: matricula,
        materia,
        mediaAprovacao: n,
      });
      if (!r.ok) toast.error(r.error);
    });
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
      <table className="min-w-full text-sm">
        <thead className="bg-zinc-50 text-xs uppercase tracking-wide text-zinc-500 dark:bg-zinc-950/40 dark:text-zinc-400">
          <tr>
            <th className="px-4 py-3 text-left font-medium">Aluno</th>
            <th className="px-4 py-3 text-left font-medium">Matrícula</th>
            {Array.from({ length: TOTAL_BIMESTRES }).map((_, i) => (
              <th key={i} className="px-2 py-3 text-center font-medium">
                B{i + 1}
              </th>
            ))}
            <th className="px-2 py-3 text-center font-medium">Média atual</th>
            <th className="px-2 py-3 text-center font-medium">Aprovação ≥</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
          {estado.map((l) => {
            const dadas = l.notas.filter((n): n is number => n !== null);
            const media = dadas.length ? dadas.reduce((a, b) => a + b, 0) / dadas.length : null;
            return (
              <tr key={l.matricula}>
                <td className="px-4 py-2 font-medium">{l.nome}</td>
                <td className="px-4 py-2 text-zinc-500">{l.matricula}</td>
                {l.notas.map((n, bi) => (
                  <td key={bi} className="px-2 py-2">
                    <Input
                      type="number"
                      min={0}
                      max={10}
                      step={0.1}
                      defaultValue={valorPraInput(n)}
                      onBlur={(e) => commitNota(l.matricula, bi, e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") (e.target as HTMLInputElement).blur();
                      }}
                      className="w-20 text-center"
                    />
                  </td>
                ))}
                <td className="px-2 py-2 text-center tabular-nums">
                  {media === null ? (
                    <span className="text-zinc-400">—</span>
                  ) : (
                    media.toFixed(2)
                  )}
                </td>
                <td className="px-2 py-2">
                  <Input
                    type="number"
                    min={0}
                    max={10}
                    step={0.1}
                    defaultValue={String(l.mediaAprovacao)}
                    onBlur={(e) => commitMedia(l.matricula, e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") (e.target as HTMLInputElement).blur();
                    }}
                    className="w-20 text-center"
                  />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
