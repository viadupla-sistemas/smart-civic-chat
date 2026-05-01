// Helpers server-only: usam supabaseAdmin (bypass RLS) — adequado para o MVP.
import { supabaseAdmin } from "@/integrations/supabase/client.server";

export async function listSecretariasServer() {
  const { data, error } = await supabaseAdmin
    .from("secretarias")
    .select("id, nome, descricao")
    .order("nome");
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function listUsuariosServer() {
  const { data, error } = await supabaseAdmin
    .from("usuarios")
    .select("id, nome, cargo, email, papel, secretaria_id, secretarias(nome)")
    .order("papel")
    .order("nome");
  if (error) throw new Error(error.message);
  return data ?? [];
}
