// ====== Edge Middleware — 仅注入安全头，不做路由拦截 ======
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { securityHeaders } from "@/lib/security-edge";

export function middleware(request: NextRequest) {
  const headers = securityHeaders();
  return NextResponse.next({ headers, request });
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|icon-.*|manifest.json|offline.html|sw.js).*)",
  ],
};
