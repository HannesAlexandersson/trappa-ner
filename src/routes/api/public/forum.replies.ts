import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { ForumReply } from "@/lib/api-schemas/forum";
import { apiError, apiHandlers, apiPost } from "@/lib/api-route";
import { authorNames, toReply } from "@/lib/forum.server";

export const Route = createFileRoute("/api/public/forum/replies")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "createForumReply",
        input: z.object({ threadId: z.uuid(), body: z.string().trim().min(1).max(5000) }),
        output: ForumReply,
        handler: async ({ input, supabase, userId }) => {
          const { data: thread } = await supabase
            .from("forum_threads")
            .select("deleted_at")
            .eq("id", input.threadId)
            .maybeSingle();
          if (!thread) throw apiError(404, "Thread not found");
          if (thread.deleted_at) throw apiError(409, "This thread has been deleted");
          const { data, error } = await supabase
            .from("forum_replies")
            .insert({ thread_id: input.threadId, author_id: userId, body: input.body })
            .select("*")
            .single();
          if (error) throw error;
          return toReply(data, await authorNames(supabase, [userId]), userId, false);
        },
      }),
    ),
  },
});
