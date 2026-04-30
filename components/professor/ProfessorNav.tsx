"use client";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useTransition } from "react";
import { motion } from "motion/react";
import { logout } from "@/app/actions/auth";

export default function ProfessorNav({
  nome,
  matricula,
  materias,
  tipo,
}: {
  nome: string;
  matricula: string;
  materias: string[];
  tipo: "professor" | "admin";
}) {
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  const ehAdmin = tipo === "admin";

  function classes(href: string) {
    const ativa = pathname === href;
    return `relative mb-2 block rounded-md px-3 py-2 text-sm transition ${
      ativa
        ? "font-medium text-amber-600 dark:text-amber-400"
        : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
    }`;
  }

  function pillSeAtivo(href: string) {
    if (pathname !== href) return null;
    return (
      <motion.span
        layoutId="prof-nav-active"
        className="absolute inset-0 rounded-md bg-amber-500/10 dark:bg-amber-400/10"
        transition={{ type: "spring", stiffness: 380, damping: 30 }}
      />
    );
  }

  return (
    <nav className="flex w-56 flex-col border-r border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="mb-6 border-b border-zinc-200 pb-4 dark:border-zinc-800">
        <p className="text-sm font-semibold">{nome}</p>
        <p className="text-xs text-zinc-500">
          {ehAdmin ? "Administrador" : "Professor"} · {matricula}
        </p>
      </div>

      {ehAdmin && (
        <Link href="/admin/usuarios" className={classes("/admin/usuarios")}>
          {pillSeAtivo("/admin/usuarios")}
          <span className="relative">Usuários</span>
        </Link>
      )}

      <Link href="/professor/notas" className={classes("/professor/notas")}>
        {pillSeAtivo("/professor/notas")}
        <span className="relative">{ehAdmin ? "Matérias" : "Minhas matérias"}</span>
      </Link>

      <Link href="/professor/avisos" className={classes("/professor/avisos")}>
        {pillSeAtivo("/professor/avisos")}
        <span className="relative">Avisos</span>
      </Link>

      <div className="mb-1 mt-2 px-3 text-xs uppercase tracking-wide text-zinc-400">
        Lançar notas
      </div>
      {materias.map((m) => {
        const href = `/professor/notas/${encodeURIComponent(m)}`;
        return (
          <Link key={m} href={href} className={classes(href).replace("mb-2", "mb-1")}>
            {pillSeAtivo(href)}
            <span className="relative">{m}</span>
          </Link>
        );
      })}

      <button
        type="button"
        disabled={pending}
        onClick={() => startTransition(() => logout())}
        className="mt-auto rounded-md px-3 py-2 text-left text-sm text-zinc-600 transition hover:bg-zinc-100 hover:text-red-600 disabled:opacity-50 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-red-400"
      >
        {pending ? "Saindo..." : "Sair"}
      </button>
    </nav>
  );
}
