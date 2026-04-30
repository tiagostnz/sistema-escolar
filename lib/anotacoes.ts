import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";

export type Anotacao = {
  id: string;
  texto: string;
  criadoEm: number;
  atualizadoEm: number;
};

export type AnotacoesPorMateria = Record<string, Anotacao[]>;
export type AnotacoesDB = Record<string, AnotacoesPorMateria>;

const DATA_DIR = path.join(process.cwd(), ".data");
const FILE = path.join(DATA_DIR, "anotacoes.json");

async function ensure() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(FILE);
  } catch {
    await fs.writeFile(FILE, "{}", "utf8");
  }
}

export async function readAnotacoes(): Promise<AnotacoesDB> {
  await ensure();
  const raw = await fs.readFile(FILE, "utf8");
  try {
    return JSON.parse(raw) as AnotacoesDB;
  } catch {
    return {};
  }
}

async function write(db: AnotacoesDB) {
  await ensure();
  await fs.writeFile(FILE, JSON.stringify(db, null, 2), "utf8");
}

export async function anotacoesDoAluno(
  matricula: string,
): Promise<AnotacoesPorMateria> {
  const db = await readAnotacoes();
  return db[matricula] ?? {};
}

export async function adicionarAnotacao(args: {
  matricula: string;
  materia: string;
  texto: string;
}) {
  const db = await readAnotacoes();
  const aluno = db[args.matricula] ?? {};
  const lista = aluno[args.materia] ?? [];
  const agora = Date.now();
  const nova: Anotacao = {
    id: crypto.randomUUID(),
    texto: args.texto,
    criadoEm: agora,
    atualizadoEm: agora,
  };
  aluno[args.materia] = [nova, ...lista];
  db[args.matricula] = aluno;
  await write(db);
}

export async function editarAnotacao(args: {
  matricula: string;
  materia: string;
  id: string;
  texto: string;
}) {
  const db = await readAnotacoes();
  const aluno = db[args.matricula] ?? {};
  const lista = aluno[args.materia] ?? [];
  aluno[args.materia] = lista.map((a) =>
    a.id === args.id ? { ...a, texto: args.texto, atualizadoEm: Date.now() } : a,
  );
  db[args.matricula] = aluno;
  await write(db);
}

export async function removerAnotacao(args: {
  matricula: string;
  materia: string;
  id: string;
}) {
  const db = await readAnotacoes();
  const aluno = db[args.matricula] ?? {};
  const lista = (aluno[args.materia] ?? []).filter((a) => a.id !== args.id);
  if (lista.length === 0) delete aluno[args.materia];
  else aluno[args.materia] = lista;
  db[args.matricula] = aluno;
  await write(db);
}
