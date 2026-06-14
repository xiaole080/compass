import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// サーバ側 Supabase クライアント。RLS の効くユーザーセッション越しにアクセスする。
// 認可の正は DB の RLS（supabase/migrations/0002_rls.sql）。
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const createClient = (
  cookieStore: ReturnType<typeof cookies>,
) => {
  return createServerClient(supabaseUrl!, supabaseKey!, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Server Component から呼ばれた場合は無視（middleware がセッションを更新）。
        }
      },
    },
  });
};
