import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/lib/auth";

export async function proxy(request: NextRequest) {
  const session = await auth.api.getSession({ headers: request.headers });
  const { pathname } = request.nextUrl;

  if (pathname === "/login") {
    // A signed request comes from an app that asks the person to sign in again.
    return session && !request.nextUrl.searchParams.has("sig")
      ? NextResponse.redirect(new URL("/today", request.url))
      : NextResponse.next();
  }

  if (pathname === "/") {
    return session
      ? NextResponse.redirect(new URL("/today", request.url))
      : NextResponse.next();
  }

  if (!session) return NextResponse.redirect(new URL("/login", request.url));

  const approved = session.user.access === "approved";
  if (approved === (pathname === "/pending")) {
    return NextResponse.redirect(
      new URL(approved ? "/today" : "/pending", request.url),
    );
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/login",
    "/pending",
    "/today/:path*",
    "/inbox/:path*",
    "/week/:path*",
    "/projects/:path*",
    "/settings/:path*",
  ],
};
