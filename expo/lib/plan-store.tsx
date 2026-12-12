import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { AppState } from "react-native";

import { getPlanState, type GetPlanStateOutput, logDose, undoDose } from "@/lib/api.gen";
import { localClock, productOf } from "@/lib/clock";
import { useI18n } from "@/lib/i18n";
import { reminders } from "@/lib/reminders";
import { useSession } from "@/lib/supabase-auth";

type PlanStore = {
  signedIn: boolean;
  /** True until the first answer for this session has arrived. */
  loading: boolean;
  failed: boolean;
  state: GetPlanStateOutput | null;
  refresh: () => Promise<void>;
  /** Logs one product now and returns its id and whether it was before the allowed time. */
  log: () => Promise<{ id: number; early: boolean }>;
  undo: (id: number) => Promise<void>;
};

const Context = createContext<PlanStore | null>(null);

export function PlanProvider({ children }: { children: ReactNode }) {
  const { session, loading: sessionLoading } = useSession();
  const userId = session?.user.id ?? null;
  const { t } = useI18n();
  const [state, setState] = useState<GetPlanStateOutput | null>(null);
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState<string | null>(null);
  const current = useRef(userId);
  current.current = userId;

  const refresh = useCallback(async () => {
    const forUser = current.current;
    if (!forUser) return;
    try {
      const next = await getPlanState(localClock());
      if (current.current !== forUser) return;
      setState(next);
      setFailed(false);
    } catch {
      if (current.current === forUser) setFailed(true);
    } finally {
      if (current.current === forUser) setLoaded(forUser);
    }
  }, []);

  useEffect(() => {
    setState(null);
    setFailed(false);
    if (userId) void refresh();
  }, [userId, refresh]);

  // The day and the wait both move while the app is in the background.
  useEffect(() => {
    const sub = AppState.addEventListener("change", (s) => {
      if (s === "active") void refresh();
    });
    return () => sub.remove();
  }, [refresh]);

  const log = useCallback(async () => {
    const result = await logDose(localClock());
    await refresh();
    return result;
  }, [refresh]);

  const undo = useCallback(
    async (id: number) => {
      await undoDose({ id });
      await refresh();
    },
    [refresh],
  );

  // One pending reminder: the moment the next product is allowed, counted from the last one logged.
  const next = state?.today?.nextAllowedAt ?? null;
  const product = productOf(state?.plan?.productType);
  const planned = useMemo(() => {
    if (!userId || !next || Date.parse(next) <= Date.now()) return [];
    return [
      {
        id: "next",
        kind: "dose" as const,
        title: t(`today.canTake.${product}`),
        body: t("reminder.body"),
        at: new Date(next),
      },
    ];
    // `t` changes with the language, so a pending reminder is rewritten when the user switches.
  }, [userId, next, product, t]);
  reminders.useSchedule(planned);

  const value = useMemo<PlanStore>(
    () => ({
      signedIn: !!userId,
      loading: sessionLoading || (!!userId && loaded !== userId),
      failed,
      state,
      refresh,
      log,
      undo,
    }),
    [userId, sessionLoading, loaded, failed, state, refresh, log, undo],
  );
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function usePlan(): PlanStore {
  const value = useContext(Context);
  if (!value) throw new Error("usePlan needs PlanProvider");
  return value;
}
