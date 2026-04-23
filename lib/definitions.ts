import { z } from "zod";

export const MatriculaSchema = z
  .string()
  .regex(/^\d{6}$/, { error: "Matrícula deve ter 6 dígitos" });

export const SenhaSchema = z
  .string()
  .min(4, { error: "Senha deve ter ao menos 4 caracteres" });

export const LoginSchema = z.object({
  matricula: MatriculaSchema,
  senha: SenhaSchema,
});

export const CadastroSchema = z.object({
  matricula: MatriculaSchema,
  nome: z.string().trim().min(2, { error: "Informe seu nome" }),
  senha: SenhaSchema,
});

export type LoginInput = z.infer<typeof LoginSchema>;
export type CadastroInput = z.infer<typeof CadastroSchema>;

export type SessionPayload = {
  matricula: string;
  nome: string;
  expiresAt: Date;
};

export type ActionResult =
  | { ok: true }
  | { ok: false; error: string };
