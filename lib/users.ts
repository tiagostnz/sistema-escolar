import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";

export type User = { matricula: string; nome: string; senhaHash: string };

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
    return JSON.parse(raw) as User[];
  } catch {
    return [];
  }
}

export async function writeUsers(users: User[]) {
  await ensure();
  await fs.writeFile(FILE, JSON.stringify(users, null, 2), "utf8");
}

export async function hashSenha(senha: string) {
  const buf = new TextEncoder().encode(senha);
  const hash = await crypto.subtle.digest("SHA-256", buf);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
