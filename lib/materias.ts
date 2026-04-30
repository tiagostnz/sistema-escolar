import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { readUsers } from "./users";

const DATA_DIR = path.join(process.cwd(), ".data");
const FILE = path.join(DATA_DIR, "materias.json");

async function ensure() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(FILE);
  } catch {
    const derivadas = await derivarDosUsuarios();
    await fs.writeFile(FILE, JSON.stringify(derivadas, null, 2), "utf8");
  }
}

async function derivarDosUsuarios(): Promise<string[]> {
  const users = await readUsers();
  const set = new Set<string>();
  for (const u of users) for (const m of u.materias ?? []) set.add(m);
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}

async function read(): Promise<string[]> {
  await ensure();
  const raw = await fs.readFile(FILE, "utf8");
  try {
    const arr = JSON.parse(raw) as string[];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

async function write(lista: string[]) {
  await ensure();
  const limpo = Array.from(new Set(lista.map((m) => m.trim()).filter(Boolean))).sort(
    (a, b) => a.localeCompare(b),
  );
  await fs.writeFile(FILE, JSON.stringify(limpo, null, 2), "utf8");
}

export async function listarMaterias(): Promise<string[]> {
  return read();
}

export async function adicionarMateria(nome: string): Promise<boolean> {
  const limpo = nome.trim();
  if (!limpo) return false;
  const lista = await read();
  if (lista.some((m) => m.toLowerCase() === limpo.toLowerCase())) return false;
  lista.push(limpo);
  await write(lista);
  return true;
}

export async function removerMateria(nome: string): Promise<boolean> {
  const lista = await read();
  const filtrada = lista.filter((m) => m !== nome);
  if (filtrada.length === lista.length) return false;
  await write(filtrada);
  return true;
}
