// lovable-skill: expo-backend-api@14. Generated from src/routes/api/public/ by `bun run gen:api`; do not edit.
import { api, setTokenProvider } from "./lovable-api";
import { getAccessToken } from "./api-auth";

export { ApiError } from "./lovable-api";

setTokenProvider(getAccessToken);

export interface CreateForumReplyInput {
  threadId: string;
  body: string;
}
export interface CreateForumReplyOutput {
  id: string;
  body: string | null;
  authorName: string;
  createdAt: string;
  deleted: boolean;
  canDelete: boolean;
}
export function createForumReply(input: CreateForumReplyInput): Promise<CreateForumReplyOutput> {
  return api.post<CreateForumReplyOutput>(`/api/public/forum/replies`, input);
}

export interface CreateForumThreadInput {
  categoryId: string;
  title: string;
  body: string;
}
export interface CreateForumThreadOutput {
  id: string;
  categoryId: string;
  title: string;
  body: string | null;
  authorName: string;
  createdAt: string;
  deleted: boolean;
  canDelete: boolean;
  replyCount: number;
}
export function createForumThread(input: CreateForumThreadInput): Promise<CreateForumThreadOutput> {
  return api.post<CreateForumThreadOutput>(`/api/public/forum/threads`, input);
}

export interface DeleteForumReplyInput {
  id: string;
}
export interface DeleteForumReplyOutput {
  ok: boolean;
}
export function deleteForumReply(input: DeleteForumReplyInput): Promise<DeleteForumReplyOutput> {
  const { id, ...rest } = input;
  return api.delete<DeleteForumReplyOutput>(`/api/public/forum/replies/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface DeleteForumThreadInput {
  id: string;
}
export interface DeleteForumThreadOutput {
  ok: boolean;
}
export function deleteForumThread(input: DeleteForumThreadInput): Promise<DeleteForumThreadOutput> {
  const { id, ...rest } = input;
  return api.delete<DeleteForumThreadOutput>(`/api/public/forum/threads/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface GetForumThreadInput {
  id: string;
}
export interface GetForumThreadOutput {
  thread: {
    id: string;
    categoryId: string;
    title: string;
    body: string | null;
    authorName: string;
    createdAt: string;
    deleted: boolean;
    canDelete: boolean;
    replyCount: number;
  };
  replies: {
    id: string;
    body: string | null;
    authorName: string;
    createdAt: string;
    deleted: boolean;
    canDelete: boolean;
  }[];
}
export function getForumThread(input: GetForumThreadInput): Promise<GetForumThreadOutput> {
  const { id, ...rest } = input;
  return api.get<GetForumThreadOutput>(`/api/public/forum/threads/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface GetPlanStateInput {
  localDate: string;
  utcOffsetMinutes: number;
}
export interface GetPlanStateOutput {
  needsOnboarding: boolean;
  firstName: string | null;
  plan: {
    productType: string;
    startUnitsPerDay: number;
    pace: string | null;
    wakeUpTime: string;
    awakeHours: number;
    startDate: string;
    endDate: string;
  } | null;
  today: {
    dayIndex: number;
    totalDays: number;
    target: number;
    intervalMinutes: number | null;
    taken: number;
    early: number;
    status: string;
    nextAllowedAt: string | null;
    lastDoseId: number | null;
    lastDoseAt: string | null;
  } | null;
  days: {
    dayIndex: number;
    date: string;
    target: number;
    intervalMinutes: number | null;
  }[];
}
export function getPlanState(input: GetPlanStateInput): Promise<GetPlanStateOutput> {
  return api.get<GetPlanStateOutput>(`/api/public/plan` + "?input=" + encodeURIComponent(JSON.stringify(input)));
}

export interface ListForumCategoriesOutput {
  categories: {
    id: string;
    name: string;
    slug: string;
    threadCount: number;
  }[];
}
export function listForumCategories(): Promise<ListForumCategoriesOutput> {
  return api.get<ListForumCategoriesOutput>(`/api/public/forum/categories`);
}

export interface ListForumThreadsInput {
  categoryId: string;
}
export interface ListForumThreadsOutput {
  threads: {
    id: string;
    categoryId: string;
    title: string;
    body: string | null;
    authorName: string;
    createdAt: string;
    deleted: boolean;
    canDelete: boolean;
    replyCount: number;
  }[];
}
export function listForumThreads(input: ListForumThreadsInput): Promise<ListForumThreadsOutput> {
  return api.get<ListForumThreadsOutput>(`/api/public/forum/threads` + "?input=" + encodeURIComponent(JSON.stringify(input)));
}

export interface LogDoseInput {
  localDate: string;
  utcOffsetMinutes: number;
}
export interface LogDoseOutput {
  id: number;
  early: boolean;
}
export function logDose(input: LogDoseInput): Promise<LogDoseOutput> {
  return api.post<LogDoseOutput>(`/api/public/doses`, input);
}

export interface PreviewPlanInput {
  firstName?: string;
  productType: "snus" | "cigarettes";
  unitsPerDay: number;
  strengthMg?: number;
  wakeUpTime: string;
  awakeHours: number;
  pace: "gentle" | "normal" | "fast";
  localDate: string;
}
export interface PreviewPlanOutput {
  totalDays: number;
  endDate: string;
  startGapMinutes: number;
  weekTwoGapMinutes: number | null;
  weekTwoUnits: number | null;
}
export function previewPlan(input: PreviewPlanInput): Promise<PreviewPlanOutput> {
  return api.post<PreviewPlanOutput>(`/api/public/plan/preview`, input);
}

export interface SavePlanInput {
  firstName?: string;
  productType: "snus" | "cigarettes";
  unitsPerDay: number;
  strengthMg?: number;
  wakeUpTime: string;
  awakeHours: number;
  pace: "gentle" | "normal" | "fast";
  localDate: string;
}
export interface SavePlanOutput {
  ok: boolean;
}
export function savePlan(input: SavePlanInput): Promise<SavePlanOutput> {
  return api.post<SavePlanOutput>(`/api/public/plan`, input);
}

export interface UndoDoseInput {
  id: number;
}
export interface UndoDoseOutput {
  ok: boolean;
}
export function undoDose(input: UndoDoseInput): Promise<UndoDoseOutput> {
  return api.delete<UndoDoseOutput>(`/api/public/doses` + "?input=" + encodeURIComponent(JSON.stringify(input)));
}
