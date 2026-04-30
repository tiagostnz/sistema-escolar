                                                                                                                                                                                                                                                                      "use client";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useTransition } from "react";
import { motion } from "motion/react";
import { logout } from "@/app/actions/auth";

const links = [
  { href: "/dashboard/notas", label: "Notas" },
  { href: "/dashboard/anotacoes", label: "Anotações" },
  { href: "/dashboard/avisos", label: "Avisos" },
  { href: "/dashboard/calendario", label: "Aulas e Professores" },
];

export default function DashboardNav({
  nome,
  matricula,
}: {
  nome: string;
  matricula: string;
}) {
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();

  return (
    <nav className="flex w-56 flex-col border-r border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="mb-6 border-b border-zinc-200 pb-4 dark:border-zinc-800">
        <p className="text-sm font-semibold">{nome}</p>
        <p className="text-xs text-zinc-500">Matrícula {matricula}</p>
      </div>
      {links.map((link) => {
        const ativo = pathname === link.href;
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`relative mb-1 block rounded-md px-3 py-2 text-sm transition ${
              ativo
                ? "font-medium text-amber-600 dark:text-amber-400"
                : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            }`}
          >
            {ativo && (
              <motion.span
                layoutId="nav-active"
                className="absolute inset-0 rounded-md bg-amber-500/10 dark:bg-amber-400/10"
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
              />
            )}
            <span className="relative">{link.label}</span>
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
