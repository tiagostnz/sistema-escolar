"use client";
import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";

const links = [
  { href: "/dashboard/notas", label: "Notas" },
  { href: "/dashboard/professores", label: "Professores" },
  { href: "/dashboard/calendario", label: "Calendário" },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [aluno, setAluno] = useState<{ nome: string; matricula: string } | null>(null);

  useEffect(() => {
    const dados = localStorage.getItem("aluno");
    if (!dados) {
      router.push("/");
      return;
    }
    setAluno(JSON.parse(dados));
  }, [router]);

  function sair() {
    localStorage.removeItem("aluno");
    router.push("/");
  }

  if (!aluno) return null;

  return (
    <div className="flex min-h-screen">
      <nav className="w-48 bg-zinc-800 p-4 text-white">
        <p className="mb-4 text-sm">Olá, {aluno.nome}</p>
        <p className="mb-4 text-xs text-zinc-400">Mat: {aluno.matricula}</p>
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={`mb-2 block w-full rounded p-2 text-left text-sm ${
              pathname === link.href ? "bg-zinc-600" : "hover:bg-zinc-700"
            }`}
          >
            {link.label}
          </Link>
        ))}
        <button
          onClick={sair}
          className="mt-4 block w-full rounded p-2 text-left text-sm text-red-400 hover:bg-zinc-700"
        >
          Sair
        </button>
      </nav>
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}
