import type { ReactNode } from "react";

type PageTitleProps = {
  children: ReactNode;
};

export default function PageTitle({ children }: PageTitleProps) {
  return (
    <h2 className="mb-6 border-b border-zinc-200 pb-3 text-xl font-semibold tracking-tight text-amber-600 dark:border-zinc-800 dark:text-amber-400">
      {children}
    </h2>
  );
}
