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

Choose **Join call** to request camera and microphone permission. The first participant waits; the second joins the same fixed session. A third participant sees **Session is full**. Media tracks stop when leaving the call or closing the page. The call uses a public STUN server by default; direct connections may not work on every network.

The workspace starts closed. Choose **Open workspace** to use Notes, Code, or Board. Notes and Code edits synchronize through the fixed Socket.IO session. The signaling service relays Yjs sync and awareness packets only; it does not keep a document copy. Content lasts only in the connected browsers' memory. The Code language selector synchronizes between participants. JavaScript can be run locally in a disposable Web Worker; output is shown in the Code workspace and execution stops after three seconds. Other languages are editor-only. Board remains a navigation placeholder for a later milestone.

## HTTPS laptop-and-phone development

For remote phone browser media APIs, run the app and a temporary HTTPS tunnel together:

```sh
npm run usTeach
```

This requires `cloudflared` installed and available on `PATH` (restart Git Bash after installing if needed). The script starts the Quick Tunnel, allows only its assigned hostname in Vite, then starts the frontend and signaling service. Open the printed HTTPS `trycloudflare.com` URL on the laptop and phone. Vite proxies Socket.IO over that same origin, including WebSocket upgrades. The temporary URL changes when the tunnel restarts. Press `Ctrl+C` to stop the app and tunnel. Quick Tunnels expose the development app publicly, so use them only for testing and do not expose secrets or a production service.

The `npm run dev` command remains available for local-only development without a tunnel.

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

The application currently implements M0–M4. Shared Board is planned for a later milestone. It has no accounts, authentication, server-side code execution, data persistence, or session history.
