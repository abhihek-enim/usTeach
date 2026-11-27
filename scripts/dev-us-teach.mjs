import { spawn } from "node:child_process";

const tunnel = spawn(
  "cloudflared",
  ["tunnel", "--url", "http://localhost:5178"],
  { stdio: ["inherit", "pipe", "pipe"], windowsHide: true },
);

let app;
let outputBuffer = "";
let stopping = false;

function stopProcessTree(child) {
  if (!child?.pid) return;
  if (process.platform === "win32") {
    const killer = spawn("taskkill", ["/PID", String(child.pid), "/T", "/F"], {
      stdio: "ignore",
      windowsHide: true,
    });
    killer.unref();
  } else {
    child.kill("SIGTERM");
  }
}

function shutdown(code = 0) {
  if (stopping) return;
  stopping = true;
  stopProcessTree(app);
  stopProcessTree(tunnel);
  setTimeout(() => process.exit(code), 250).unref();
}

function handleTunnelOutput(stream, chunk) {
  const message = chunk.toString();
  stream.write(message);
  outputBuffer = `${outputBuffer}${message}`.slice(-4096);

  if (app) return;
  const url = outputBuffer.match(
    /https:\/\/[a-z0-9-]+\.trycloudflare\.com/i,
  )?.[0];
  if (!url) return;

  const hostname = new URL(url).hostname;
  console.log(`\nTeaching Room HTTPS: ${url}`);
  console.log(
    "Starting the app. Press Ctrl+C to stop both the app and tunnel.\n",
  );

  const npmCommand = process.platform === "win32" ? "npm.cmd" : "npm";
  app = spawn(npmCommand, ["run", "dev"], {
    env: {
      ...process.env,
      __VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS: hostname,
    },
    stdio: "inherit",
    shell: process.platform === "win32",
    windowsHide: true,
  });

  app.on("error", (error) => {
    console.error(`Could not start the Teaching Room app: ${error.message}`);
    shutdown(1);
  });
  app.on("exit", (code) => shutdown(code ?? 1));
}

tunnel.stdout.on("data", (chunk) => handleTunnelOutput(process.stdout, chunk));
tunnel.stderr.on("data", (chunk) => handleTunnelOutput(process.stderr, chunk));
tunnel.on("error", (error) => {
  console.error(`Could not start cloudflared: ${error.message}`);
  console.error(
    "Install cloudflared, restart your terminal, and run npm run usTeach again.",
  );
  shutdown(1);
});
tunnel.on("exit", (code) => {
  if (!stopping) {
    console.error(
      `cloudflared exited${code === null ? "" : ` with code ${code}`}.`,
    );
    shutdown(code ?? 1);
  }
});

process.on("SIGINT", () => shutdown(0));
process.on("SIGTERM", () => shutdown(0));
