import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { ForumReply, ForumThread } from "@/lib/api-schemas/forum";
import { apiDelete, apiError, apiGet, apiHandlers } from "@/lib/api-route";
import { authorNames, isModerator, toReply, toThread } from "@/lib/forum.server";

export const Route = createFileRoute("/api/public/forum/threads/$id")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getForumThread",
        input: z.object({ id: z.uuid() }),
        output: z.object({ thread: ForumThread, replies: z.array(ForumReply) }),
        handler: async ({ input, supabase, userId }) => {
          const { data: thread, error } = await supabase.from("forum_threads").select("*").eq("id", input.id).maybeSingle();
          if (error) throw error;
          if (!thread) throw apiError(404, "Thread not found");
          const { data: replies, error: replyError } = await supabase
            .from("forum_replies")
            .select("*")
            .eq("thread_id", input.id)
            .order("created_at");
          if (replyError) throw replyError;
          const [names, mod] = await Promise.all([
            authorNames(supabase, [thread.author_id, ...replies.map((r) => r.author_id)]),
            isModerator(supabase, userId),
          ]);
          return {
            thread: toThread(thread, names, userId, mod, replies.filter((r) => r.deleted_at === null).length),
            replies: replies.map((r) => toReply(r, names, userId, mod)),
          };
        },
      }),
      // Soft delete: the row stays, marked deleted, and its replies remain readable.
      apiDelete({
        name: "deleteForumThread",
        input: z.object({ id: z.uuid() }),
        output: z.object({ ok: z.boolean() }),
        handler: async ({ input, supabase }) => {
          const { error } = await supabase.rpc("soft_delete_forum_thread", { _thread_id: input.id });
          if (error) throw apiError(403, "You can't delete this thread");
          return { ok: true };
        },
      }),
    ),
  },
});
