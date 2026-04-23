import { NextResponse, type NextRequest } from "next/server";
import { decrypt } from "@/lib/jwt";

export async function proxy(request: NextRequest) {
  const token = request.cookies.get("session")?.value;
  const session = await decrypt(token);
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/dashboard") && !session) {
    return NextResponse.redirect(new URL("/", request.url));
  }
  if (pathname === "/" && session) {
    return NextResponse.redirect(new URL("/dashboard/notas", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/dashboard/:path*"],
};
