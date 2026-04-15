import type { ReactNode } from "react";

type PageTitleProps = {
  children: ReactNode;
};

export default function PageTitle({ children }: PageTitleProps) {
  return <h2 className="mb-4 text-lg font-bold">{children}</h2>;
}
