import { z } from "zod/v4";

export const ForumCategory = z.object({ id: z.uuid(), name: z.string(), slug: z.string(), threadCount: z.number() });

export const ForumThread = z.object({
  id: z.uuid(),
  categoryId: z.uuid(),
  title: z.string(),
  /** Null once the thread is deleted; its replies stay. */
  body: z.string().nullable(),
  authorName: z.string(),
  createdAt: z.iso.datetime(),
  deleted: z.boolean(),
  canDelete: z.boolean(),
  replyCount: z.number(),
});

export const ForumReply = z.object({
  id: z.uuid(),
  body: z.string().nullable(),
  authorName: z.string(),
  createdAt: z.iso.datetime(),
  deleted: z.boolean(),
  canDelete: z.boolean(),
});
