import { forwardRef, type InputHTMLAttributes } from "react";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  invalid?: boolean;
};

const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { className = "", invalid = false, ...props },
  ref,
) {
  const base =
    "rounded-md border px-3 py-2 text-sm outline-none transition placeholder:text-zinc-400 dark:placeholder:text-zinc-500";
  const colors = invalid
    ? "border-red-500 bg-white text-zinc-900 focus:border-red-500 focus:ring-1 focus:ring-red-500 dark:bg-zinc-800 dark:text-zinc-100"
    : "border-zinc-300 bg-white text-zinc-900 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:focus:border-amber-400 dark:focus:ring-amber-400";
  return (
    <input
      ref={ref}
      aria-invalid={invalid || undefined}
      {...props}
      className={`${base} ${colors} ${className}`}
    />
  );
});

export default Input;
