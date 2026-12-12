import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";

type Db = SupabaseClient<Database>;
type ThreadRow = Database["public"]["Tables"]["forum_threads"]["Row"];
type ReplyRow = Database["public"]["Tables"]["forum_replies"]["Row"];

export const iso = (value: string) => new Date(value).toISOString();

export async function authorNames(supabase: Db, ids: string[]): Promise<Map<string, string>> {
  const unique = [...new Set(ids)];
  if (unique.length === 0) return new Map();
  const { data, error } = await supabase.from("profiles").select("id, first_name").in("id", unique);
  if (error) throw error;
  return new Map(data.map((p) => [p.id, p.first_name?.trim() || "Member"]));
}

export async function isModerator(supabase: Db, userId: string): Promise<boolean> {
  const { data } = await supabase.from("forum_moderators").select("user_id").eq("user_id", userId).maybeSingle();
  return !!data;
}

export function toThread(row: ThreadRow, names: Map<string, string>, userId: string, mod: boolean, replyCount: number) {
  const deleted = row.deleted_at !== null;
  return {
    id: row.id,
    categoryId: row.category_id,
    title: deleted ? "Deleted thread" : row.title,
    body: deleted ? null : row.body,
    authorName: names.get(row.author_id) ?? "Member",
    createdAt: iso(row.created_at),
    deleted,
    canDelete: !deleted && (mod || row.author_id === userId),
    replyCount,
  };
}

export function toReply(row: ReplyRow, names: Map<string, string>, userId: string, mod: boolean) {
  const deleted = row.deleted_at !== null;
  return {
    id: row.id,
    body: deleted ? null : row.body,
    authorName: names.get(row.author_id) ?? "Member",
    createdAt: iso(row.created_at),
    deleted,
    canDelete: !deleted && (mod || row.author_id === userId),
  };
}
