import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { ForumThread } from "@/lib/api-schemas/forum";
import { apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { authorNames, isModerator, toThread } from "@/lib/forum.server";

export const Route = createFileRoute("/api/public/forum/threads")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listForumThreads",
        input: z.object({ categoryId: z.uuid() }),
        output: z.object({ threads: z.array(ForumThread) }),
        handler: async ({ input, supabase, userId }) => {
          const { data, error } = await supabase
            .from("forum_threads")
            .select("*")
            .eq("category_id", input.categoryId)
            .order("created_at", { ascending: false });
          if (error) throw error;
          const ids = data.map((t) => t.id);
          const { data: replies, error: replyError } = ids.length
            ? await supabase.from("forum_replies").select("thread_id").in("thread_id", ids).is("deleted_at", null)
            : { data: [], error: null };
          if (replyError) throw replyError;
          const [names, mod] = await Promise.all([
            authorNames(supabase, data.map((t) => t.author_id)),
            isModerator(supabase, userId),
          ]);
          return {
            threads: data
              // A deleted thread stays listed only while it still has replies to read.
              .map((t) => toThread(t, names, userId, mod, replies.filter((r) => r.thread_id === t.id).length))
              .filter((t) => !t.deleted || t.replyCount > 0),
          };
        },
      }),
      apiPost({
        name: "createForumThread",
        input: z.object({
          categoryId: z.uuid(),
          title: z.string().trim().min(1).max(140),
          body: z.string().trim().min(1).max(5000),
        }),
        output: ForumThread,
        handler: async ({ input, supabase, userId }) => {
          const { data, error } = await supabase
            .from("forum_threads")
            .insert({ category_id: input.categoryId, author_id: userId, title: input.title, body: input.body })
            .select("*")
            .single();
          if (error) throw error;
          return toThread(data, await authorNames(supabase, [userId]), userId, false, 0);
        },
      }),
    ),
  },
});
