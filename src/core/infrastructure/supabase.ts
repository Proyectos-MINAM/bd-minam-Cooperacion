import { createClient } from "@supabase/supabase-js";
const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
if (!url || !key || !key.startsWith("sb_publishable_")) throw new Error("Configuración de Supabase no disponible.");
export const supabase = createClient(url, key);
