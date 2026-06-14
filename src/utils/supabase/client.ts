import { createBrowserClient } from "@supabase/ssr";

// ブラウザ側 Supabase クライアント（publishable key・RLSで保護）。
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const createClient = () =>
  createBrowserClient(supabaseUrl!, supabaseKey!);
