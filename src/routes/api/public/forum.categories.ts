import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { ForumCategory } from "@/lib/api-schemas/forum";
import { apiGet, apiHandlers } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/forum/categories")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listForumCategories",
        output: z.object({ categories: z.array(ForumCategory) }),
        handler: async ({ supabase }) => {
          const [{ data, error }, { data: threads, error: threadError }] = await Promise.all([
            supabase.from("forum_categories").select("id, name, slug").order("created_at"),
            supabase.from("forum_threads").select("category_id").is("deleted_at", null),
          ]);
          if (error) throw error;
          if (threadError) throw threadError;
          return {
            categories: data.map((c) => ({
              ...c,
              threadCount: threads.filter((t) => t.category_id === c.id).length,
            })),
          };
        },
      }),
    ),
  },
});
