import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";

export type TipoUsuario = "aluno" | "professor" | "admin";

export type User = {
  matricula: string;
  nome: string;
  senhaHash: string;
  tipo: TipoUsuario;
  materias?: string[];
};

const DATA_DIR = path.join(process.cwd(), ".data");
const FILE = path.join(DATA_DIR, "users.json");

async function ensure() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(FILE);
  } catch {
    await fs.writeFile(FILE, "[]", "utf8");
  }
}

export async function readUsers(): Promise<User[]> {
  await ensure();
  const raw = await fs.readFile(FILE, "utf8");
  try {
    const parsed = JSON.parse(raw) as Partial<User>[];
    return parsed.map((u) => ({
      matricula: u.matricula!,
      nome: u.nome!,
      senhaHash: u.senhaHash!,
      tipo: (u.tipo ?? "aluno") as TipoUsuario,
      materias: u.materias,
    }));
  } catch {
    return [];
  }
}

export async function writeUsers(users: User[]) {
  await ensure();
  await fs.writeFile(FILE, JSON.stringify(users, null, 2), "utf8");
}

export async function findUser(matricula: string): Promise<User | null> {
  const users = await readUsers();
  return users.find((u) => u.matricula === matricula) ?? null;
}

export async function listAlunos(): Promise<User[]> {
  const users = await readUsers();
  return users.filter((u) => u.tipo === "aluno");
}

export async function listProfessores(): Promise<User[]> {
  const users = await readUsers();
  return users.filter((u) => u.tipo === "professor");
}

export async function proximaMatricula(faixa: "professor" | "aluno"): Promise<string> {
  const users = await readUsers();
  const inicio = faixa === "professor" ? 100000 : 569928;
  const fim = faixa === "professor" ? 199999 : 999999;
  const ocupadas = new Set(users.map((u) => u.matricula));
  for (let n = inicio; n <= fim; n++) {
    const candidata = String(n).padStart(6, "0");
    if (!ocupadas.has(candidata)) return candidata;
  }
  throw new Error("Não há matrícula livre nessa faixa");
}

export async function hashSenha(senha: string) {
  const buf = new TextEncoder().encode(senha);
  const hash = await crypto.subtle.digest("SHA-256", buf);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
