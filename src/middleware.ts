import { type NextRequest } from "next/server";
import { updateSession } from "@/utils/supabase/middleware";

// 全リクエストで Supabase セッションを更新（静的アセットは除外）。
export async function middleware(request: NextRequest) {
  return await updateSession(request);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
