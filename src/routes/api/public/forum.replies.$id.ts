import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiDelete, apiError, apiHandlers } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/forum/replies/$id")({
  server: {
    handlers: apiHandlers(
      apiDelete({
        name: "deleteForumReply",
        input: z.object({ id: z.uuid() }),
        output: z.object({ ok: z.boolean() }),
        handler: async ({ input, supabase }) => {
          const { error } = await supabase.rpc("soft_delete_forum_reply", { _reply_id: input.id });
          if (error) throw apiError(403, "You can't delete this reply");
          return { ok: true };
        },
      }),
    ),
  },
});
