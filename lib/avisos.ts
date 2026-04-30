import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";

export type TipoAviso = "prova" | "trabalho";

export type Aviso = {
  id: string;
  materia: string;
  professor: string;
  tipo: TipoAviso;
  titulo: string;
  descricao?: string;
  data: string;
  criadoEm: number;
};

const DATA_DIR = path.join(process.cwd(), ".data");
const FILE = path.join(DATA_DIR, "avisos.json");

async function ensure() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(FILE);
  } catch {
    await fs.writeFile(FILE, "[]", "utf8");
  }
}

async function read(): Promise<Aviso[]> {
  await ensure();
  const raw = await fs.readFile(FILE, "utf8");
  try {
    return JSON.parse(raw) as Aviso[];
  } catch {
    return [];
  }
}

async function write(lista: Aviso[]) {
  await ensure();
  await fs.writeFile(FILE, JSON.stringify(lista, null, 2), "utf8");
}

export async function avisosDoProfessor(matriculaProfessor: string): Promise<Aviso[]> {
  const lista = await read();
  return lista
    .filter((a) => a.professor === matriculaProfessor)
    .sort((a, b) => a.data.localeCompare(b.data));
}

export async function avisosDasMaterias(materias: string[]): Promise<Aviso[]> {
  if (materias.length === 0) return [];
  const set = new Set(materias);
  const lista = await read();
  return lista
    .filter((a) => set.has(a.materia))
    .sort((a, b) => a.data.localeCompare(b.data));
}

export async function adicionarAviso(input: Omit<Aviso, "id" | "criadoEm">): Promise<Aviso> {
  const lista = await read();
  const novo: Aviso = {
    ...input,
    id: crypto.randomUUID(),
    criadoEm: Date.now(),
  };
  lista.push(novo);
  await write(lista);
  return novo;
}

export async function editarAviso(args: {
  id: string;
  professor?: string;
  patch: Partial<Pick<Aviso, "tipo" | "titulo" | "descricao" | "data" | "materia">>;
}): Promise<boolean> {
  const lista = await read();
  const idx = lista.findIndex((a) =>
    a.id === args.id && (args.professor === undefined || a.professor === args.professor),
  );
  if (idx === -1) return false;
  lista[idx] = { ...lista[idx], ...args.patch };
  await write(lista);
  return true;
}

export async function removerAviso(id: string, professor?: string): Promise<boolean> {
  const lista = await read();
  const filtrada = lista.filter(
    (a) => !(a.id === id && (professor === undefined || a.professor === professor)),
  );
  if (filtrada.length === lista.length) return false;
  await write(filtrada);
  return true;
}
