import path from "node:path";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

const projectRoot = path.dirname(fileURLToPath(import.meta.url));
const repositoryRoot = path.resolve(projectRoot, "../..");

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, repositoryRoot, "");
  const signalingPort = env.PORT || "3002";

  return {
    envDir: repositoryRoot,
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: [
        { find: "@", replacement: path.resolve(projectRoot, "src") },
        {
          // y-monaco 0.1.6 still imports Monaco's pre-0.58 deep path.
          find: "monaco-editor/esm/vs/editor/editor.api.js",
          replacement: path.resolve(
            repositoryRoot,
            "node_modules/monaco-editor/esm/vs/editor/editor.api.js",
          ),
        },
      ],
    },
    server: {
      host: "0.0.0.0",
      port: Number(env.VITE_PORT || 5178),
      strictPort: true,
      proxy: {
        "/socket.io": {
          target: `http://127.0.0.1:${signalingPort}`,
          ws: true,
        },
      },
    },
  };
});
