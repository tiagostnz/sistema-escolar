import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";

export const TOTAL_BIMESTRES = 4;

export type MateriaNotas = {
  mediaAprovacao: number;
  notas: (number | null)[];
};

export type NotasPorMateria = Record<string, MateriaNotas>;
export type NotasDB = Record<string, NotasPorMateria>;

const DATA_DIR = path.join(process.cwd(), ".data");
const FILE = path.join(DATA_DIR, "notas.json");

async function ensure() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(FILE);
  } catch {
    await fs.writeFile(FILE, "{}", "utf8");
  }
}

export async function readNotas(): Promise<NotasDB> {
  await ensure();
  const raw = await fs.readFile(FILE, "utf8");
  try {
    return JSON.parse(raw) as NotasDB;
  } catch {
    return {};
  }
}

export async function writeNotas(db: NotasDB) {
  await ensure();
  await fs.writeFile(FILE, JSON.stringify(db, null, 2), "utf8");
}

export async function notasDoAluno(matricula: string): Promise<NotasPorMateria> {
  const db = await readNotas();
  return db[matricula] ?? {};
}

export async function alunosDaMateria(
  materia: string,
): Promise<{ matricula: string; dados: MateriaNotas }[]> {
  const db = await readNotas();
  const lista: { matricula: string; dados: MateriaNotas }[] = [];
  for (const [matricula, mats] of Object.entries(db)) {
    if (mats[materia]) lista.push({ matricula, dados: mats[materia] });
  }
  return lista;
}

export async function salvarNota(args: {
  matricula: string;
  materia: string;
  bimestre: number;
  valor: number | null;
  mediaAprovacaoPadrao?: number;
}) {
  const db = await readNotas();
  const aluno = db[args.matricula] ?? {};
  const atual = aluno[args.materia] ?? {
    mediaAprovacao: args.mediaAprovacaoPadrao ?? 6,
    notas: Array(TOTAL_BIMESTRES).fill(null),
  };
  const notas = [...atual.notas];
  notas[args.bimestre] = args.valor;
  aluno[args.materia] = { ...atual, notas };
  db[args.matricula] = aluno;
  await writeNotas(db);
}

export async function salvarMediaAprovacao(args: {
  matricula: string;
  materia: string;
  mediaAprovacao: number;
}) {
  const db = await readNotas();
  const aluno = db[args.matricula] ?? {};
  const atual = aluno[args.materia] ?? {
    mediaAprovacao: args.mediaAprovacao,
    notas: Array(TOTAL_BIMESTRES).fill(null),
  };
  aluno[args.materia] = { ...atual, mediaAprovacao: args.mediaAprovacao };
  db[args.matricula] = aluno;
  await writeNotas(db);
}
