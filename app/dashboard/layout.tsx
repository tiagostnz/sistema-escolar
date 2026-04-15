"use client";
import { useEffect, useSyncExternalStore } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";

const links = [
  { href: "/dashboard/notas", label: "Notas" },
  { href: "/dashboard/professores", label: "Professores" },
  { href: "/dashboard/calendario", label: "Calendário" },
];

type Aluno = { nome: string; matricula: string };

// Cache para manter identidade estável entre leituras (exigência do useSyncExternalStore)
let cachedRaw: string | null = null;
let cachedAluno: Aluno | null = null;

function getAlunoSnapshot(): Aluno | null {
  const raw = localStorage.getItem("aluno");
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedAluno = raw ? (JSON.parse(raw) as Aluno) : null;
  }
  return cachedAluno;
}

function getServerAlunoSnapshot(): Aluno | null {
  return null;
}

function subscribeAluno(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const aluno = useSyncExternalStore(
    subscribeAluno,
    getAlunoSnapshot,
    getServerAlunoSnapshot,
  );

  useEffect(() => {
    if (!aluno) router.push("/");
  }, [aluno, router]);

  function sair() {
    localStorage.removeItem("aluno");
    cachedRaw = null;
    cachedAluno = null;
    router.push("/");
  }

  if (!aluno) return null;

  return (
    <div className="flex flex-1">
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
