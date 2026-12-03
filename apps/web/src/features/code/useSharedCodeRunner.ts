import { useEffect } from "react";
import type {
  SharedCodeRunRequest,
  SharedWorkspaceSession,
} from "@/lib/collaboration/SharedWorkspaceSession";
import { runJavaScriptInWorker } from "./runJavaScript";

interface ActiveRun {
  id: string;
  cancel: () => void;
}

function isCodeRunRequest(value: unknown): value is SharedCodeRunRequest {
  if (typeof value !== "object" || value === null) return false;
  const request = value as Partial<SharedCodeRunRequest>;
  return (
    typeof request.id === "string" &&
    typeof request.source === "string" &&
    request.language === "javascript" &&
    typeof request.requester === "number" &&
    typeof request.startedAt === "number"
  );
}

function loadSeenRunIds() {
  if (typeof window === "undefined") return new Set<string>();
  try {
    const saved = window.sessionStorage.getItem("usteach:seen-code-runs:v1");
    const ids: unknown = saved ? JSON.parse(saved) : [];
    return new Set(
      Array.isArray(ids)
        ? ids.filter((id): id is string => typeof id === "string")
        : [],
    );
  } catch {
    return new Set<string>();
  }
}

function rememberRunId(seen: Set<string>, id: string) {
  seen.add(id);
  if (seen.size > 80) {
    const oldest = seen.values().next().value;
    if (oldest) seen.delete(oldest);
  }
  try {
    window.sessionStorage.setItem(
      "usteach:seen-code-runs:v1",
      JSON.stringify([...seen]),
    );
  } catch {
    // The in-memory guard still prevents duplicate runs for this page session.
  }
}

export function useSharedCodeRunner(session: SharedWorkspaceSession | null) {
  useEffect(() => {
    if (!session) return;

    const seenRuns = loadSeenRunIds();
    const latestRunByClient = new Map<number, string>();
    const activeRuns = new Map<number, ActiveRun>();
    const localParticipantId = session.awareness.clientID;

    const runAvailableRequests = () => {
      session.awareness.getStates().forEach((state, clientId) => {
        const requestValue = state.codeRun;
        if (
          !isCodeRunRequest(requestValue) ||
          requestValue.requester !== clientId
        ) {
          return;
        }
        if (seenRuns.has(requestValue.id)) return;
        if (Date.now() - requestValue.startedAt > 120_000) return;
        rememberRunId(seenRuns, requestValue.id);
        latestRunByClient.set(clientId, requestValue.id);

        activeRuns.get(clientId)?.cancel();
        const resultKey = `${clientId}:${requestValue.id}:${localParticipantId}`;
        session.codeRunResults.set(resultKey, {
          id: requestValue.id,
          participantId: localParticipantId,
          lines: [],
          status: "running",
          completedAt: null,
        });

        const handle = runJavaScriptInWorker(requestValue.source);
        activeRuns.set(clientId, {
          id: requestValue.id,
          cancel: handle.cancel,
        });
        void handle.promise.then((output) => {
          if (
            output.status === "cancelled" ||
            activeRuns.get(clientId)?.id !== requestValue.id ||
            latestRunByClient.get(clientId) !== requestValue.id
          ) {
            return;
          }
          session.codeRunResults.set(resultKey, {
            id: requestValue.id,
            participantId: localParticipantId,
            lines: output.lines,
            status:
              output.status === "complete"
                ? "complete"
                : output.status === "timeout"
                  ? "timeout"
                  : "error",
            completedAt: Date.now(),
          });
          activeRuns.delete(clientId);
        });
      });
    };

    session.awareness.on("update", runAvailableRequests);
    runAvailableRequests();

    return () => {
      session.awareness.off("update", runAvailableRequests);
      activeRuns.forEach((run) => run.cancel());
      activeRuns.clear();
    };
  }, [session]);
}
