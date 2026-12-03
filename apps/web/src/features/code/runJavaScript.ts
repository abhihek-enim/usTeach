export type JavaScriptRunStatus =
  "complete" | "timeout" | "error" | "cancelled";

export interface JavaScriptRunOutput {
  status: JavaScriptRunStatus;
  lines: string[];
}

export interface JavaScriptRunHandle {
  promise: Promise<JavaScriptRunOutput>;
  cancel: () => void;
}

export function runJavaScriptInWorker(source: string): JavaScriptRunHandle {
  const workerSource = `
    const printValue = (value) => {
      if (typeof value === "string") return value;
      try { return JSON.stringify(value) ?? String(value); }
      catch { return String(value); }
    };
    const write = (level, values) => self.postMessage({
      type: "line",
      level,
      text: Array.from(values, printValue).join(" ").slice(0, 5000)
    });
    console.log = (...values) => write("log", values);
    console.info = (...values) => write("log", values);
    console.warn = (...values) => write("warn", values);
    console.error = (...values) => write("error", values);
    self.onmessage = async ({ data: code }) => {
      try {
        const result = await new Function(
          '"use strict"; return (async () => {\\n' + code + '\\n})()'
        )();
        if (result !== undefined) write("result", [result]);
        self.postMessage({ type: "done" });
      } catch (error) {
        const detail = error instanceof Error ? error.stack || error.message : printValue(error);
        write("error", [detail]);
        self.postMessage({ type: "failed" });
      }
    };
  `;

  const lines: string[] = [];
  let worker: Worker;
  let objectUrl: string | null = null;

  try {
    objectUrl = URL.createObjectURL(
      new Blob([workerSource], { type: "text/javascript" }),
    );
    worker = new Worker(objectUrl);
  } catch (error) {
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    return {
      promise: Promise.resolve({
        status: "error",
        lines: [
          error instanceof Error
            ? `Could not start JavaScript worker: ${error.message}`
            : "Could not start JavaScript worker.",
        ],
      }),
      cancel: () => {},
    };
  }

  let settled = false;
  let workerFailed = false;
  let resolveRun!: (output: JavaScriptRunOutput) => void;
  const promise = new Promise<JavaScriptRunOutput>((resolve) => {
    resolveRun = resolve;
  });

  const finish = (status: JavaScriptRunStatus) => {
    if (settled) return;
    settled = true;
    window.clearTimeout(timeoutId);
    worker.terminate();
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    resolveRun({ status, lines: [...lines] });
  };

  const timeoutId = window.setTimeout(() => {
    lines.push("Execution stopped after 3 seconds.");
    finish("timeout");
  }, 3000);

  worker.onmessage = (event: MessageEvent<{ type: string; text?: string }>) => {
    if (event.data.type === "failed") {
      workerFailed = true;
      return;
    }
    if (event.data.type === "done") {
      finish(workerFailed ? "error" : "complete");
      return;
    }
    if (event.data.type === "line" && event.data.text) {
      lines.push(event.data.text);
      if (lines.length > 100) lines.splice(0, lines.length - 100);
    }
  };
  worker.onerror = (event) => {
    lines.push(`Worker error: ${event.message}`);
    finish("error");
  };
  worker.postMessage(source);

  return {
    promise,
    cancel: () => finish("cancelled"),
  };
}
