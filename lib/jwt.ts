import { SignJWT, jwtVerify, type JWTPayload } from "jose";
import type { SessionPayload } from "./definitions";

const SECRET = process.env.SESSION_SECRET;
if (!SECRET) throw new Error("SESSION_SECRET ausente em .env.local");
const key = new TextEncoder().encode(SECRET);

export async function encrypt(payload: SessionPayload) {
  return new SignJWT(payload as unknown as JWTPayload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(key);
}

export async function decrypt(token?: string): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key, { algorithms: ["HS256"] });
    return {
      matricula: payload.matricula as string,
      nome: payload.nome as string,
      tipo: (payload.tipo as SessionPayload["tipo"]) ?? "aluno",
      expiresAt: new Date(payload.expiresAt as string),
    };
  } catch {
    return null;
  }
}
