# Teaching Room

A two-person browser teaching room. The current implementation includes the M0 project foundation, M1 fixed-session WebRTC call, M2 responsive room UI, M3 collaborative Notes, and M4 shared Monaco code editor.

## Requirements

- Node.js 20.19+ or 22.13+
- npm 10+

## Install and run

From the repository root:

```sh
npm install
cp .env.example .env
npm run dev
```

On PowerShell, use `Copy-Item .env.example .env` in place of `cp`. The web app is available at `http://localhost:5178`; Vite also binds to `0.0.0.0` for local-network access. The signaling service listens on port `3002`. The page connects through Vite's same-origin `/socket.io` proxy.

Choose **Join call** to request camera and microphone permission. The first participant waits; the second joins the same fixed session. A third participant sees **Session is full**. Media tracks stop when leaving the call or closing the page. Signaling and media health are tracked separately: a signaling reconnect keeps an active peer connection alive, and a brief peer disconnect reserves that session slot for 45 seconds. ICE failures trigger automatic restart attempts and, if needed, a fresh peer connection. The UI offers a manual retry if recovery still fails.

The app uses browser WebRTC congestion control and samples local connection stats every two seconds. If packet loss, latency, jitter, or available bitrate stay poor for several samples, it reduces outgoing video from up to 720p to lower resolutions and frame rates; severe sustained conditions can pause outgoing video while leaving the microphone active. Video quality steps back up after the connection remains stable. These measurements stay in the browser and are not stored. A public STUN server is the default; networks that block direct peer connections may need a TURN relay configured through `ICE_SERVERS_JSON`.

The workspace starts closed. Choose **Open workspace** to use Notes or Code. Notes pages and the shared code buffer synchronize between participants through the fixed Socket.IO session. The signaling service relays Yjs sync and awareness packets; it does not keep a document copy. Each browser automatically saves its workspace snapshot in local storage, so notes and pages remain available after reload on that browser. Notes supports nested pages, rich text blocks, and Markdown paste that converts headings, lists, quotes, links, and code samples into formatted content. The bundled Notion export in `apps/web/public/notion-notes` seeds a shared **Javascript** page tree the first time Notes opens; this adds the exported pages without replacing existing notes.

In Code, choose **Run on both sides** to send the current JavaScript snapshot to both participants. Each browser runs it in a temporary Web Worker, with a three-second limit, and shares its output in the workspace. Other languages are editor-only. Code execution does not run on the signaling server.

## HTTPS laptop-and-phone development

For remote phone browser media APIs, run the app and a temporary HTTPS tunnel together:

```sh
npm run usTeach
```

This requires `cloudflared` installed and available on `PATH` (restart Git Bash after installing if needed). The script starts the Quick Tunnel, allows only its assigned hostname in Vite, then starts the frontend and signaling service. Open the printed HTTPS `trycloudflare.com` URL on the laptop and phone. Vite proxies Socket.IO over that same origin, including WebSocket upgrades. The temporary URL changes when the tunnel restarts. Press `Ctrl+C` to stop the app and tunnel. Quick Tunnels expose the development app publicly, so use them only for testing and do not expose secrets or a production service.

The `npm run dev` command remains available for local-only development without a tunnel.

## Deploy with Netlify and Render

The repo includes `netlify.toml` and `render.yaml` for a split deployment. Netlify hosts the Vite frontend. Render runs the Socket.IO signaling service, which the call and shared workspace require. Do not deploy only the static site if you need calls or collaboration.

1. In Netlify, import this GitHub repository and deploy the `main` branch. Netlify reads `netlify.toml`: build command `npm run build`, publish directory `apps/web/dist`, Node.js `22.13.0`.
2. In Render, create a Blueprint from this same repository and select `render.yaml`. Set `CLIENT_ORIGIN` to the full Netlify site origin, for example `https://your-site.netlify.app` (no trailing slash). Render builds the signaling service and starts it on Render's assigned port.
3. Copy the Render service URL, such as `https://usteach-signaling.onrender.com`. In Netlify's environment variables, set `VITE_SIGNALING_URL` to that URL, then trigger a new deploy. The browser connects to Render using HTTPS with Socket.IO's WebSocket upgrade.
4. Open the Netlify HTTPS URL on both devices and join the same session. If Render's free service has been idle, its first connection may take about a minute while it wakes up; use an always-on plan to avoid that delay.

For local development, leave `VITE_SIGNALING_URL` empty; Vite continues proxying `/socket.io` to the local signaling service. Set `ICE_SERVERS_JSON` on Render only if you configure a TURN provider.

## Checks

```sh
npm run typecheck
npm run lint
npm run build
npm run format:check
npm run test
```

## ICE server configuration

The signaling service uses `stun:stun.l.google.com:19302` by default. To configure additional ICE servers, set `ICE_SERVERS_JSON` in the root `.env` to a JSON array, for example:

```env
ICE_SERVERS_JSON=[{"urls":"turn:turn.example.net:3478","username":"short-lived-user","credential":"short-lived-credential"}]
```

The signaling server sends this configuration to participants when they join. Use short-lived TURN credentials from your TURN provider; anyone who joins the unauthenticated fixed session can inspect runtime ICE settings. Never commit TURN credentials or put them in browser-exposed `VITE_` variables. STUN alone does not guarantee connectivity on restrictive networks.

The application currently implements M0–M4. It has no accounts, authentication, server-side code execution, server-side data storage, or session history. Notes and code persistence is local to each browser.
