import type { HTMLAttributes } from "react";

type CardProps = HTMLAttributes<HTMLDivElement>;

export default function Card({ className = "", children, ...props }: CardProps) {
  return (
    <div {...props} className={`rounded border p-3 ${className}`}>
      {children}
    </div>
  );
}
