import { NextResponse, type NextRequest } from "next/server";
import { decrypt } from "@/lib/jwt";

export async function proxy(request: NextRequest) {
  const token = request.cookies.get("session")?.value;
  const session = await decrypt(token);
  const { pathname } = request.nextUrl;

  const ehAluno = pathname.startsWith("/dashboard");
  const ehProfessor = pathname.startsWith("/professor");
  const ehAdmin = pathname.startsWith("/admin");

  if ((ehAluno || ehProfessor || ehAdmin) && !session) {
    return NextResponse.redirect(new URL("/", request.url));
  }
  if (ehAdmin && session?.tipo !== "admin") {
    const fallback =
      session?.tipo === "professor" ? "/professor/notas" : "/dashboard/notas";
    return NextResponse.redirect(new URL(fallback, request.url));
  }
  if (ehAluno && session?.tipo !== "aluno") {
    const destino = session?.tipo === "admin" ? "/admin/usuarios" : "/professor/notas";
    return NextResponse.redirect(new URL(destino, request.url));
  }
  if (ehProfessor && session?.tipo !== "professor" && session?.tipo !== "admin") {
    return NextResponse.redirect(new URL("/dashboard/notas", request.url));
  }
  if (pathname === "/" && session) {
    const destino =
      session.tipo === "admin"
        ? "/admin/usuarios"
        : session.tipo === "professor"
          ? "/professor/notas"
          : "/dashboard/notas";
    return NextResponse.redirect(new URL(destino, request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/dashboard/:path*", "/professor/:path*", "/admin/:path*"],
};
