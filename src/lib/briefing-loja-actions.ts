"use server";

import { supabaseAdmin } from "@/lib/supabase";

const TABLE = "briefings_loja";

/* O formulário e as telas de admin usam chaves camelCase; o Postgres usa
   snake_case. As funções abaixo convertem nas duas direções de forma genérica,
   então não há um mapa de ~70 campos para manter. */
function toSnake(key: string): string {
  return key.replace(/[A-Z]/g, (m) => `_${m.toLowerCase()}`);
}
function toCamel(key: string): string {
  return key.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase());
}

function keysToSnake(obj: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === "") continue;
    out[toSnake(k)] = v;
  }
  return out;
}
function keysToCamel<T extends Record<string, unknown>>(row: T): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(row)) out[toCamel(k)] = v;
  return out;
}

export async function saveBriefingLoja(
  data: Record<string, string | number | undefined>,
) {
  const payload = keysToSnake(data);
  const { data: row, error } = await supabaseAdmin()
    .from(TABLE)
    .insert(payload)
    .select()
    .single();
  if (error) throw error;
  return keysToCamel(row);
}

export async function getAllBriefingsLoja() {
  const { data, error } = await supabaseAdmin()
    .from(TABLE)
    .select(
      "id, created_at, nome_marca, nome_responsavel, instagram_arroba, objetivo_principal, tres_palavras",
    )
    .order("created_at", { ascending: true });
  if (error) throw error;
  return (data ?? []).map(keysToCamel);
}

export async function getBriefingLojaById(id: string) {
  const { data, error } = await supabaseAdmin()
    .from(TABLE)
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data ? keysToCamel(data) : null;
}
