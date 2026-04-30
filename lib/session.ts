import "server-only";
import { cookies } from "next/headers";
import { encrypt, decrypt } from "./jwt";
import type { SessionPayload } from "./definitions";
import type { TipoUsuario } from "./users";

const COOKIE = "session";
const MAX_AGE = 7 * 24 * 60 * 60 * 1000;

export async function createSession(
  matricula: string,
  nome: string,
  tipo: TipoUsuario,
) {
  const expiresAt = new Date(Date.now() + MAX_AGE);
  const token = await encrypt({ matricula, nome, tipo, expiresAt });
  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    expires: expiresAt,
    path: "/",
  });
}

export async function deleteSession() {
  const jar = await cookies();
  jar.delete(COOKIE);
}

export async function getSession(): Promise<SessionPayload | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  return decrypt(token);
}
