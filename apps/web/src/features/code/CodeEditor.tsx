import { useEffect, useState } from "react";
import { Check, CircleDot, LoaderCircle, Play, Terminal } from "lucide-react";
import { loader } from "@monaco-editor/react";
import Editor from "@monaco-editor/react";
import * as monaco from "monaco-editor/editor/editor.api.js";
import { MonacoBinding } from "y-monaco";
import "monaco-editor/language/css/monaco.contribution.js";
import "monaco-editor/language/html/monaco.contribution.js";
import "monaco-editor/language/json/monaco.contribution.js";
import "monaco-editor/language/typescript/monaco.contribution.js";
import "monaco-editor/languages/definitions/python/register.js";
import type {
  SharedCodeRunRequest,
  SharedCodeRunResult,
  SharedWorkspaceSession,
} from "@/lib/collaboration/SharedWorkspaceSession";
import EditorWorker from "monaco-editor/editor/editor.worker.js?worker";
import JsonWorker from "monaco-editor/language/json/json.worker.js?worker";
import CssWorker from "monaco-editor/language/css/css.worker.js?worker";
import HtmlWorker from "monaco-editor/language/html/html.worker.js?worker";
import TypeScriptWorker from "monaco-editor/language/typescript/ts.worker.js?worker";

type CodeLanguage =
  "javascript" | "typescript" | "html" | "css" | "json" | "python";

const languages: { id: CodeLanguage; label: string }[] = [
  { id: "javascript", label: "JavaScript" },
  { id: "typescript", label: "TypeScript" },
  { id: "html", label: "HTML" },
  { id: "css", label: "CSS" },
  { id: "json", label: "JSON" },
  { id: "python", label: "Python" },
];

function isCodeLanguage(value: unknown): value is CodeLanguage {
  return languages.some((language) => language.id === value);
}

function isRunRequest(value: unknown): value is SharedCodeRunRequest {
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

const workerConstructors = {
  editor: EditorWorker,
  json: JsonWorker,
  css: CssWorker,
  html: HtmlWorker,
  typescript: TypeScriptWorker,
  javascript: TypeScriptWorker,
};

type WorkerEnvironment = {
  MonacoEnvironment?: {
    getWorker: (_workerId: string, label: string) => Worker;
  };
};

(globalThis as typeof globalThis & WorkerEnvironment).MonacoEnvironment = {
  getWorker: (_workerId, label) => {
    const WorkerConstructor =
      workerConstructors[label as keyof typeof workerConstructors] ??
      workerConstructors.editor;
    return new WorkerConstructor();
  },
};
loader.config({ monaco });

export function CodeEditor({
  session,
  collaborationStatus,
  collaborationError,
}: {
  session: SharedWorkspaceSession;
  collaborationStatus: "offline" | "waiting" | "syncing" | "synced" | "error";
  collaborationError: string | null;
}) {
  const [language, setLanguage] = useState<CodeLanguage>(() => {
    const current = session.codeSettings.get("language");
    return isCodeLanguage(current) ? current : "javascript";
  });
  const [editor, setEditor] =
    useState<monaco.editor.IStandaloneCodeEditor | null>(null);
  const [remoteCursorStyles, setRemoteCursorStyles] = useState("");
  const [, setRunRevision] = useState(0);

  useEffect(() => {
    const settings = session.codeSettings;
    const syncLanguage = () => {
      const selected = settings.get("language");
      if (isCodeLanguage(selected)) setLanguage(selected);
    };

    settings.observe(syncLanguage);
    if (!settings.has("language")) settings.set("language", "javascript");
    syncLanguage();
    return () => settings.unobserve(syncLanguage);
  }, [session]);

  useEffect(() => {
    const model = editor?.getModel();
    if (!editor || !model) return;

    const binding = new MonacoBinding(
      session.code,
      model,
      new Set([editor]),
      session.awareness,
    );
    return () => {
      binding.destroy();
      session.awareness.setLocalStateField("selection", null);
    };
  }, [editor, session]);

  useEffect(() => {
    const updateRemoteCursorStyles = () => {
      const rules: string[] = [];
      session.awareness.getStates().forEach((state, clientId) => {
        if (clientId === session.doc.clientID) return;
        const candidateColor: unknown = state.user?.color;
        const color =
          typeof candidateColor === "string" &&
          /^#[0-9a-f]{6}$/i.test(candidateColor)
            ? candidateColor
            : "#67e8f9";
        rules.push(
          `.yRemoteSelection-${clientId}{background-color:${color}40}`,
          `.yRemoteSelectionHead-${clientId}{border-left:2px solid ${color}}`,
        );
      });
      setRemoteCursorStyles(rules.join("\n"));
    };

    session.awareness.on("change", updateRemoteCursorStyles);
    updateRemoteCursorStyles();
    return () => session.awareness.off("change", updateRemoteCursorStyles);
  }, [session]);

  useEffect(() => {
    const updateRunState = () => setRunRevision((revision) => revision + 1);
    session.awareness.on("update", updateRunState);
    session.codeRunResults.observe(updateRunState);
    return () => {
      session.awareness.off("update", updateRunState);
      session.codeRunResults.unobserve(updateRunState);
    };
  }, [session]);

  const statusText = {
    offline: "Waiting for connection",
    waiting: "Waiting for the other participant",
    syncing: "Syncing shared code",
    synced: "Shared code live",
    error: "Code sync needs attention",
  }[collaborationStatus];

  const runRequests = Array.from(session.awareness.getStates().entries())
    .map(([clientId, state]) => ({
      clientId,
      request: isRunRequest(state.codeRun) ? state.codeRun : null,
    }))
    .filter(
      (entry): entry is { clientId: number; request: SharedCodeRunRequest } =>
        entry.request !== null && entry.request.requester === entry.clientId,
    )
    .sort(
      (left, right) =>
        right.request.startedAt - left.request.startedAt ||
        right.request.id.localeCompare(left.request.id),
    );
  const latestRun = runRequests[0]?.request ?? null;
  const remoteParticipantIds = new Set(
    Array.from(session.awareness.getStates().keys()).filter(
      (clientId) => clientId !== session.awareness.clientID,
    ),
  );
  const latestResults = latestRun
    ? Array.from(session.codeRunResults.values()).filter(
        (result) => result.id === latestRun.id,
      )
    : [];
  const localResult = latestResults.find(
    (result) => result.participantId === session.awareness.clientID,
  );
  const remoteResult = latestResults.find((result) =>
    remoteParticipantIds.has(result.participantId),
  );
  const isRunning = Boolean(
    latestRun && (!localResult || localResult.status === "running"),
  );

  const runJavaScript = () => {
    if (language !== "javascript") return;
    session.codeRunResults.clear();
    const request: SharedCodeRunRequest = {
      id:
        globalThis.crypto?.randomUUID?.() ??
        `run-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      source: session.code.toString(),
      language: "javascript",
      requester: session.awareness.clientID,
      startedAt: Date.now(),
    };
    session.awareness.setLocalStateField("codeRun", request);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2 text-sm font-medium text-slate-200">
          <span
            className={`size-2 rounded-full ${collaborationStatus === "synced" ? "bg-emerald-400" : collaborationStatus === "error" ? "bg-rose-400" : "bg-amber-300"}`}
          />
          {statusText}
        </div>
        <label className="flex items-center gap-2 text-xs text-slate-400">
          Language
          <select
            aria-label="Shared code language"
            value={language}
            onChange={(event) => {
              const selected = event.currentTarget.value as CodeLanguage;
              session.codeSettings.set("language", selected);
            }}
            className="min-h-9 rounded-lg border border-white/10 bg-[#191922] px-2.5 text-xs text-slate-100 outline-none focus-visible:ring-2 focus-visible:ring-violet-300"
          >
            {languages.map(({ id, label }) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {collaborationError && (
        <p
          className="border-b border-rose-400/20 px-4 py-2 text-xs text-rose-200 sm:px-6"
          role="status"
        >
          {collaborationError}
        </p>
      )}

      <div className="shared-code-editor min-h-[14rem] flex-1 overflow-hidden">
        <style>{remoteCursorStyles}</style>
        <Editor
          height="100%"
          path="teaching-room/shared-code"
          language={language}
          defaultValue=""
          theme="vs-dark"
          onMount={(mountedEditor) => setEditor(mountedEditor)}
          options={{
            automaticLayout: true,
            fontSize: 14,
            lineNumbers: "on",
            minimap: { enabled: false },
            padding: { top: 14, bottom: 14 },
            scrollBeyondLastLine: false,
            tabSize: 2,
            wordWrap: "off",
          }}
        />
      </div>

      <section className="flex max-h-64 min-h-40 flex-col border-t border-white/[0.08] bg-[#111116]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] px-4 py-2.5 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="grid size-7 place-items-center rounded-md bg-violet-300/10 text-violet-200">
              <Terminal size={14} />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-200">Run output</p>
              <p className="truncate text-[10px] text-slate-500">
                {latestRun
                  ? `Started by ${latestRun.requester === session.awareness.clientID ? "you" : "your participant"}`
                  : language === "javascript"
                    ? "Runs in a worker on both devices"
                    : "Execution is available for JavaScript"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={runJavaScript}
            disabled={language !== "javascript" || isRunning}
            className="inline-flex min-h-9 items-center gap-2 rounded-lg bg-violet-400 px-3.5 text-xs font-semibold text-[#16131d] shadow-sm shadow-violet-950/30 transition hover:bg-violet-300 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isRunning ? (
              <LoaderCircle className="animate-spin" size={14} />
            ) : (
              <Play size={14} fill="currentColor" />
            )}
            {isRunning ? "Running…" : "Run on both sides"}
          </button>
        </div>
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-px overflow-y-auto bg-white/[0.06] sm:grid-cols-2">
          <RunOutputCard
            title="This device"
            result={localResult}
            request={latestRun}
            participantAvailable
          />
          <RunOutputCard
            title="Other participant"
            result={remoteResult}
            request={latestRun}
            participantAvailable={remoteParticipantIds.size > 0}
          />
        </div>
      </section>
    </div>
  );
}

function RunOutputCard({
  title,
  result,
  request,
  participantAvailable,
}: {
  title: string;
  result: SharedCodeRunResult | undefined;
  request: SharedCodeRunRequest | null;
  participantAvailable: boolean;
}) {
  const currentResult = result?.id === request?.id ? result : undefined;
  const statusText = !request
    ? "Ready"
    : currentResult?.status === "running"
      ? "Running"
      : currentResult?.status === "complete"
        ? "Complete"
        : currentResult?.status === "timeout"
          ? "Timed out"
          : currentResult?.status === "error"
            ? "Error"
            : participantAvailable
              ? "Starting"
              : "Waiting for participant";
  const isActive = currentResult?.status === "running";

  return (
    <div className="flex min-h-24 min-w-0 flex-col bg-[#111116] p-3 sm:p-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2 text-[11px] font-medium text-slate-300">
          {isActive ? (
            <CircleDot
              className="shrink-0 animate-pulse text-amber-300"
              size={13}
            />
          ) : currentResult?.status === "complete" ? (
            <Check className="shrink-0 text-emerald-400" size={13} />
          ) : (
            <span className="size-1.5 shrink-0 rounded-full bg-slate-600" />
          )}
          <span className="truncate">{title}</span>
        </div>
        <span className="shrink-0 text-[10px] text-slate-500">
          {statusText}
        </span>
      </div>
      <pre
        aria-live="polite"
        className="min-h-10 flex-1 overflow-auto whitespace-pre-wrap break-words font-mono text-[11px] leading-5 text-slate-300"
      >
        {!request
          ? "Run shared JavaScript to see the result here."
          : currentResult?.lines.length
            ? currentResult.lines.join("\n")
            : currentResult?.status === "running"
              ? "Executing…"
              : participantAvailable
                ? "Waiting for the result…"
                : "The other participant is not connected."}
      </pre>
    </div>
  );
}
