"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { motion, AnimatePresence } from "motion/react";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import FieldError from "@/components/ui/FieldError";
import {
  LoginSchema,
  CadastroSchema,
  type LoginInput,
  type CadastroInput,
} from "@/lib/definitions";
import { login, cadastrar } from "@/app/actions/auth";

type Modo = "entrar" | "cadastrar";

export default function LoginPage() {
  const router = useRouter();
  const [modo, setModo] = useState<Modo>("entrar");
  const [pending, startTransition] = useTransition();

  const schema = modo === "entrar" ? LoginSchema : CadastroSchema;
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<LoginInput & Partial<CadastroInput>>({
    resolver: zodResolver(schema),
    mode: "onBlur",
  });

  function trocar(m: Modo) {
    setModo(m);
    reset();
  }

  function onSubmit(values: LoginInput & Partial<CadastroInput>) {
    startTransition(async () => {
      const result =
        modo === "entrar"
          ? await login({ matricula: values.matricula, senha: values.senha })
          : await cadastrar({
              matricula: values.matricula,
              nome: values.nome ?? "",
              senha: values.senha,
            });

      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(modo === "entrar" ? "Bem-vindo!" : "Conta criada!");
      const destino =
        result.tipo === "admin"
          ? "/admin/usuarios"
          : result.tipo === "professor"
            ? "/professor/notas"
            : "/dashboard/notas";
      router.push(destino);
      router.refresh();
    });
  }

  return (
    <div className="flex flex-1 items-center justify-center px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="w-full max-w-sm rounded-xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-2xl"
      >
        <h1 className="mb-1 text-2xl font-bold tracking-tight text-amber-600 dark:text-amber-400">
          Sistema Escolar
        </h1>
        <p className="mb-5 text-sm text-zinc-500 dark:text-zinc-400">
          {modo === "entrar" ? "Acesse sua conta" : "Crie uma nova conta"}
        </p>

        <div className="mb-5 flex rounded-md border border-zinc-200 p-1 dark:border-zinc-800">
          {(["entrar", "cadastrar"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => trocar(m)}
              className={`relative flex-1 rounded py-1.5 text-sm font-medium capitalize transition ${
                modo === m
                  ? "text-zinc-950"
                  : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
              }`}
            >
              {modo === m && (
                <motion.span
                  layoutId="modo-pill"
                  className="absolute inset-0 rounded bg-amber-400"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
              <span className="relative">{m}</span>
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3" noValidate>
          <div className="space-y-1">
            <Input
              placeholder="Matrícula (6 dígitos)"
              inputMode="numeric"
              maxLength={6}
              autoComplete="username"
              invalid={!!errors.matricula}
              className="w-full"
              {...register("matricula")}
            />
            <FieldError message={errors.matricula?.message} />
          </div>

          <AnimatePresence initial={false}>
            {modo === "cadastrar" && (
              <motion.div
                key="nome"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.18 }}
                className="space-y-1 overflow-hidden"
              >
                <Input
                  placeholder="Nome completo"
                  autoComplete="name"
                  invalid={!!errors.nome}
                  className="w-full"
                  {...register("nome")}
                />
                <FieldError message={errors.nome?.message} />
              </motion.div>
            )}
          </AnimatePresence>

          <div className="space-y-1">
            <Input
              placeholder="Senha"
              type="password"
              autoComplete={modo === "entrar" ? "current-password" : "new-password"}
              invalid={!!errors.senha}
              className="w-full"
              {...register("senha")}
            />
            <FieldError message={errors.senha?.message} />
          </div>

          <Button type="submit" loading={pending} className="w-full">
            {modo === "entrar" ? "Entrar" : "Cadastrar"}
          </Button>
        </form>
      </motion.div>
    </div>
  );
}
