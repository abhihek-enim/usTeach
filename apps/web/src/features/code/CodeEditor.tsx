import { useEffect, useState } from "react";
import { loader } from "@monaco-editor/react";
import Editor from "@monaco-editor/react";
import * as monaco from "monaco-editor/editor/editor.api.js";
import { MonacoBinding } from "y-monaco";
import "monaco-editor/language/css/monaco.contribution.js";
import "monaco-editor/language/html/monaco.contribution.js";
import "monaco-editor/language/json/monaco.contribution.js";
import "monaco-editor/language/typescript/monaco.contribution.js";
import "monaco-editor/languages/definitions/python/register.js";
import type { SharedWorkspaceSession } from "@/lib/collaboration/SharedWorkspaceSession";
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
  const [runOutput, setRunOutput] = useState<string[]>([]);
  const [isRunning, setIsRunning] = useState(false);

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

  const statusText = {
    offline: "Waiting for connection",
    waiting: "Waiting for the other participant",
    syncing: "Syncing shared code",
    synced: "Shared code live",
    error: "Code sync needs attention",
  }[collaborationStatus];

  const runJavaScript = () => {
    if (language !== "javascript") return;
    setRunOutput([]);
    setIsRunning(true);

    const workerSource = `
      const printValue = (value) => {
        if (typeof value === "string") return value;
        try { return JSON.stringify(value) ?? String(value); }
        catch { return String(value); }
      };
      self.onmessage = async ({ data: source }) => {
        const write = (type, values) => self.postMessage({
          type,
          text: Array.from(values, printValue).join(" ")
        });
        console.log = (...values) => write("log", values);
        console.info = (...values) => write("log", values);
        console.warn = (...values) => write("warn", values);
        console.error = (...values) => write("error", values);
        try {
          const result = await new Function(
            '"use strict"; return (async () => {\\n' + source + '\\n})()'
          )();
          if (result !== undefined) self.postMessage({ type: "result", text: printValue(result) });
          self.postMessage({ type: "done" });
        } catch (error) {
          self.postMessage({ type: "error", text: error instanceof Error ? error.stack || error.message : printValue(error) });
          self.postMessage({ type: "done" });
        }
      };
    `;
    const workerUrl = URL.createObjectURL(
      new Blob([workerSource], { type: "text/javascript" }),
    );
    const worker = new Worker(workerUrl);
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      window.clearTimeout(timeoutId);
      worker.terminate();
      URL.revokeObjectURL(workerUrl);
      setIsRunning(false);
    };
    const timeoutId = window.setTimeout(() => {
      setRunOutput((lines) => [...lines, "Execution stopped after 3 seconds."]);
      finish();
    }, 3000);

    worker.onmessage = (
      event: MessageEvent<{ type: string; text?: string }>,
    ) => {
      if (event.data.type === "done") {
        finish();
        return;
      }
      if (event.data.text) {
        const prefix = event.data.type === "error" ? "Error: " : "";
        setRunOutput((lines) =>
          [...lines, `${prefix}${event.data.text}`].slice(-100),
        );
      }
    };
    worker.onerror = (event) => {
      setRunOutput((lines) => [...lines, `Worker error: ${event.message}`]);
      finish();
    };
    worker.postMessage(session.code.toString());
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

      <section className="flex max-h-44 min-h-16 flex-col border-t border-white/[0.08] bg-[#101016]">
        <div className="flex items-center justify-between gap-3 px-4 py-2 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Output
            </span>
            {language !== "javascript" && (
              <span className="text-xs text-slate-500">
                Run is available for JavaScript
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={runJavaScript}
            disabled={language !== "javascript" || isRunning}
            className="min-h-8 rounded-md bg-violet-500 px-3 text-xs font-semibold text-white transition hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isRunning ? "Running…" : "Run JavaScript"}
          </button>
        </div>
        <pre
          aria-live="polite"
          className="min-h-8 overflow-auto px-4 pb-3 font-mono text-xs leading-5 text-slate-200 sm:px-6"
        >
          {runOutput.length ? runOutput.join("\n") : "Ready"}
        </pre>
      </section>
    </div>
  );
}
