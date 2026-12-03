import { lazy, Suspense, useEffect, useRef, useState } from "react";
import {
  BookOpen,
  Camera,
  CameraOff,
  Code2,
  Eye,
  EyeOff,
  LayoutPanelTop,
  LoaderCircle,
  Mic,
  MicOff,
  Phone,
  PhoneOff,
  Radio,
  Users,
  Wifi,
  WifiOff,
  RefreshCw,
  type LucideIcon,
} from "lucide-react";
import { useCallSession } from "@/hooks/useCallSession";
import { useSharedCodeRunner } from "@/features/code/useSharedCodeRunner";

const NotesEditor = lazy(() =>
  import("@/features/notes/NotesEditor").then((module) => ({
    default: module.NotesEditor,
  })),
);
const CodeEditor = lazy(() =>
  import("@/features/code/CodeEditor").then((module) => ({
    default: module.CodeEditor,
  })),
);

type WorkspaceId = "notes" | "code";

const workspaces: { id: WorkspaceId; label: string; icon: LucideIcon }[] = [
  { id: "notes", label: "Notes", icon: BookOpen },
  { id: "code", label: "Code", icon: Code2 },
];

const callStatusLabels = {
  idle: "Ready to join",
  requesting: "Requesting camera and microphone",
  joining: "Joining fixed session",
  waiting: "Waiting for the other participant",
  connecting: "Connecting the call",
  connected: "Connected",
  reconnecting: "Reconnecting",
  disconnected: "Signaling disconnected",
  full: "Session is full",
  failed: "Call needs attention",
} as const;

const workspaceDescriptions: Record<WorkspaceId, string> = {
  notes: "Shared pages and notes.",
  code: "One shared code buffer with synchronized language selection.",
};

export default function App() {
  const call = useCallSession();
  useSharedCodeRunner(call.workspaceSession);
  const [activeWorkspace, setActiveWorkspace] = useState<WorkspaceId>("notes");
  const [isWorkspaceVisible, setWorkspaceVisible] = useState(false);
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const [localVideoError, setLocalVideoError] = useState(false);

  useEffect(() => {
    const video = localVideoRef.current;
    if (!video) return;
    video.srcObject = call.snapshot.localStream;
    setLocalVideoError(false);
    if (call.snapshot.localStream) {
      void video.play().catch(() => setLocalVideoError(true));
    }
  }, [call.snapshot.localStream]);

  useEffect(() => {
    const video = remoteVideoRef.current;
    if (!video) return;
    video.srcObject = call.snapshot.remoteStream;
    if (call.snapshot.remoteStream) void video.play().catch(() => undefined);
  }, [call.snapshot.remoteStream]);

  const canJoin =
    call.snapshot.callStatus === "idle" ||
    call.snapshot.callStatus === "full" ||
    (call.snapshot.callStatus === "failed" && !call.snapshot.localStream);
  const activeTab = workspaces.find(
    (workspace) => workspace.id === activeWorkspace,
  )!;
  const hasOtherParticipant =
    call.snapshot.participantCount > 1 || Boolean(call.snapshot.remoteStream);
  const isImmersiveCall = !isWorkspaceVisible && hasOtherParticipant;

  useEffect(() => {
    if (hasOtherParticipant) setWorkspaceVisible(false);
  }, [hasOtherParticipant]);

  return (
    <main
      className={`relative flex text-slate-100 ${isImmersiveCall ? "h-svh min-h-[420px] flex-col overflow-hidden bg-black p-0" : isWorkspaceVisible ? "h-svh min-h-0 flex-col overflow-hidden bg-[#111117] px-4 pt-4 pb-0 sm:px-6 sm:pt-5 lg:px-8" : "min-h-screen flex-col bg-[#111117] px-4 py-4 pb-40 sm:px-6 sm:py-5 sm:pb-28 lg:px-8"}`}
    >
      <div
        className={`relative mx-auto flex min-h-0 w-full flex-1 flex-col ${isImmersiveCall ? "max-w-none gap-0" : "max-w-[1600px] gap-4"}`}
      >
        <header
          className={`flex shrink-0 flex-col gap-4 border-b border-white/10 pb-4 ${isImmersiveCall ? "absolute inset-x-0 top-0 z-20 rounded-b-[28px] border-white/20 bg-[#111117]/45 px-4 py-4 backdrop-blur-xl sm:px-6 lg:px-8" : ""}`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-violet-400/15 text-violet-200">
                <Radio size={20} />
              </div>
              <div>
                <p className="text-sm font-semibold tracking-wide text-white">
                  Teaching Room
                </p>
                <p className="text-xs text-slate-400">Two-person session</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span
                className="inline-flex min-h-9 items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 text-slate-300"
                aria-live="polite"
              >
                <span
                  className={`size-2 rounded-full ${call.snapshot.signalingConnected ? "bg-emerald-400" : "animate-pulse bg-amber-300"}`}
                />
                {call.snapshot.signalingConnected
                  ? "Signaling connected"
                  : "Connecting to signaling"}
              </span>
              <span className="inline-flex min-h-9 items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 text-slate-300">
                <Users size={14} /> {call.snapshot.participantCount}/2
              </span>
              {call.snapshot.peerReconnecting && (
                <span
                  className="inline-flex min-h-9 items-center gap-2 rounded-full border border-amber-300/20 bg-amber-300/[0.07] px-3 text-amber-100"
                  role="status"
                >
                  <WifiOff size={14} /> Other participant reconnecting
                </span>
              )}
              {call.snapshot.localStream && (
                <span
                  className={`inline-flex min-h-9 items-center gap-2 rounded-full border px-3 ${call.snapshot.networkQuality === "poor" ? "border-rose-300/20 bg-rose-300/[0.07] text-rose-100" : call.snapshot.networkQuality === "fair" || call.snapshot.videoQuality !== "high" ? "border-amber-300/20 bg-amber-300/[0.07] text-amber-100" : "border-emerald-300/20 bg-emerald-300/[0.07] text-emerald-100"}`}
                  aria-live="polite"
                >
                  {call.snapshot.networkQuality === "poor" ||
                  call.snapshot.videoQuality === "paused" ? (
                    <WifiOff size={14} />
                  ) : (
                    <Wifi size={14} />
                  )}
                  {call.snapshot.videoQuality === "paused"
                    ? "Audio prioritized"
                    : call.snapshot.networkQuality === "poor"
                      ? "Poor connection"
                      : call.snapshot.networkQuality === "fair"
                        ? "Weak connection"
                        : call.snapshot.networkQuality === "unknown"
                          ? "Checking connection"
                          : call.snapshot.videoQuality !== "high"
                            ? "Video quality reduced"
                            : "Connection good"}
                </span>
              )}
            </div>
          </div>

          {isWorkspaceVisible && (
            <nav
              className="flex min-w-0 gap-1 overflow-x-auto"
              role="tablist"
              aria-label="Workspaces"
            >
              {workspaces.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  id={`tab-${id}`}
                  type="button"
                  role="tab"
                  aria-selected={activeWorkspace === id}
                  aria-controls="workspace-panel"
                  onClick={() => setActiveWorkspace(id)}
                  className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-t-lg border-b-2 px-4 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-200 ${activeWorkspace === id ? "border-violet-300 bg-violet-300/[0.08] text-violet-100" : "border-transparent text-slate-400 hover:bg-white/[0.04] hover:text-slate-200"}`}
                >
                  <Icon size={16} /> {label}
                </button>
              ))}
            </nav>
          )}
        </header>

        <div
          className={
            isImmersiveCall
              ? "absolute inset-0"
              : isWorkspaceVisible
                ? "grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)_minmax(6rem,18svh)] gap-2 overflow-hidden lg:grid-cols-[minmax(0,3fr)_minmax(230px,1fr)] lg:grid-rows-1 lg:gap-4"
                : "grid flex-1 content-start gap-4 lg:grid-cols-1"
          }
        >
          {isWorkspaceVisible && (
            <section
              key="workspace"
              id="workspace-panel"
              role="tabpanel"
              aria-labelledby={`tab-${activeWorkspace}`}
              className="flex h-full min-h-0 min-w-0 flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#191922]"
            >
              <WorkspacePanel
                workspace={activeTab}
                description={workspaceDescriptions[activeWorkspace]}
                session={call.workspaceSession}
                collaboration={call.collaborationSnapshot}
              />
            </section>
          )}

          <aside
            key="participant-videos"
            aria-label="Participants"
            className={`min-w-0 ${isImmersiveCall ? "absolute inset-0 overflow-hidden bg-black" : isWorkspaceVisible ? "grid h-full min-h-0 grid-cols-2 gap-2 lg:grid-cols-1 lg:grid-rows-2" : "grid content-start gap-4 grid-cols-1 sm:grid-cols-2"}`}
          >
            <VideoTile
              label="You"
              displayMode={isImmersiveCall ? "picture-in-picture" : "standard"}
              compact={isWorkspaceVisible}
              streamPresent={Boolean(call.snapshot.localStream)}
            >
              <video
                ref={localVideoRef}
                autoPlay
                muted
                playsInline
                className={`absolute inset-0 h-full w-full object-cover ${call.snapshot.localStream && call.snapshot.cameraEnabled ? "" : "hidden"}`}
                aria-label="Your camera preview"
              />
              {(!call.snapshot.localStream ||
                !call.snapshot.cameraEnabled ||
                localVideoError) && (
                <VideoPlaceholder
                  icon={call.snapshot.localStream ? CameraOff : Camera}
                  text={
                    localVideoError
                      ? "Camera preview is unavailable"
                      : call.snapshot.localStream
                        ? "Your camera is off"
                        : "Your video appears here after joining"
                  }
                />
              )}
              <TileBadge className={isImmersiveCall ? "bottom-2 left-2" : ""}>
                You
              </TileBadge>
            </VideoTile>

            <VideoTile
              label="Other participant"
              displayMode={isImmersiveCall ? "stage" : "standard"}
              compact={isWorkspaceVisible}
              streamPresent={Boolean(call.snapshot.remoteStream)}
            >
              <video
                ref={remoteVideoRef}
                autoPlay
                playsInline
                className={`absolute inset-0 h-full w-full object-cover ${call.snapshot.remoteStream ? "" : "hidden"}`}
                aria-label="Other participant's video"
              />
              {!call.snapshot.remoteStream && (
                <VideoPlaceholder
                  icon={Users}
                  text={
                    call.snapshot.callStatus === "full"
                      ? "The room already has two participants"
                      : "Waiting for the other participant"
                  }
                />
              )}
              <TileBadge
                className={isImmersiveCall ? "bottom-24 left-6 sm:left-7" : ""}
              >
                Other participant
              </TileBadge>
            </VideoTile>
          </aside>
        </div>

        <footer
          className={`z-30 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 ${isImmersiveCall ? "absolute inset-x-0 bottom-0 flex justify-center" : isWorkspaceVisible ? "shrink-0 border-t border-white/10 bg-[#111117]/95 backdrop-blur sm:px-6 lg:px-8" : "fixed inset-x-0 bottom-0 border-t border-white/10 bg-[#111117]/95 backdrop-blur sm:px-6 lg:px-8"}`}
        >
          <div
            className={`mx-auto grid grid-cols-2 items-center justify-center gap-2 sm:flex sm:flex-wrap sm:gap-3 ${isImmersiveCall ? "w-fit max-w-[calc(100%-1rem)] rounded-[28px] border border-white/20 bg-[#28262b]/55 px-3 py-2 shadow-2xl backdrop-blur-2xl sm:px-5" : "w-full max-w-[1600px]"}`}
          >
            {canJoin ? (
              <button
                type="button"
                onClick={() => void call.join()}
                disabled={!call.snapshot.signalingConnected}
                className="col-span-2 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-violet-300 px-5 py-3 text-sm font-semibold text-[#17141f] transition hover:bg-violet-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-200 disabled:cursor-not-allowed disabled:opacity-50 sm:col-span-1 sm:w-auto"
              >
                <Phone size={17} />
                {call.snapshot.callStatus === "full" ||
                call.snapshot.callStatus === "failed"
                  ? "Try joining again"
                  : "Join call"}
              </button>
            ) : call.snapshot.localStream ? (
              <>
                <ControlButton
                  label={call.snapshot.microphoneEnabled ? "Mute" : "Unmute"}
                  ariaLabel={
                    call.snapshot.microphoneEnabled
                      ? "Mute microphone"
                      : "Unmute microphone"
                  }
                  active={call.snapshot.microphoneEnabled}
                  onClick={call.toggleMicrophone}
                  icon={call.snapshot.microphoneEnabled ? Mic : MicOff}
                />
                <ControlButton
                  label={
                    call.snapshot.cameraEnabled ? "Camera off" : "Camera on"
                  }
                  ariaLabel={
                    call.snapshot.cameraEnabled
                      ? "Turn camera off"
                      : "Turn camera on"
                  }
                  active={call.snapshot.cameraEnabled}
                  onClick={call.toggleCamera}
                  icon={call.snapshot.cameraEnabled ? Camera : CameraOff}
                />
                {call.snapshot.callStatus === "failed" && (
                  <button
                    type="button"
                    onClick={call.reconnectMedia}
                    className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-amber-300/20 bg-amber-300/[0.08] px-4 py-3 text-sm font-medium text-amber-100 transition hover:bg-amber-300/[0.14] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200 sm:w-auto"
                  >
                    <RefreshCw size={16} /> Try reconnect
                  </button>
                )}
                <button
                  type="button"
                  onClick={call.leave}
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-rose-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-rose-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-300 sm:w-auto"
                >
                  <PhoneOff size={17} /> Leave call
                </button>
              </>
            ) : call.snapshot.callStatus === "requesting" ? (
              <button
                type="button"
                onClick={call.leave}
                className="col-span-2 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-white/10 px-5 py-3 text-sm text-slate-200 sm:col-span-1 sm:w-auto"
              >
                Cancel permission request
              </button>
            ) : (
              <div
                className="col-span-2 inline-flex min-h-12 items-center justify-center gap-2 px-4 text-sm text-slate-300 sm:col-span-1"
                aria-live="polite"
              >
                <LoaderCircle
                  className="animate-spin text-violet-200"
                  size={17}
                />
                {callStatusLabels[call.snapshot.callStatus]}
              </div>
            )}

            <button
              type="button"
              onClick={() => setWorkspaceVisible((visible) => !visible)}
              aria-pressed={!isWorkspaceVisible}
              aria-label={
                isWorkspaceVisible ? "Close workspace" : "Open workspace"
              }
              className="col-span-2 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3 text-sm font-medium text-slate-200 transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-200 sm:col-span-1 sm:w-auto"
            >
              {isWorkspaceVisible ? <EyeOff size={17} /> : <Eye size={17} />}
              {isWorkspaceVisible ? "Close workspace" : "Open workspace"}
            </button>
          </div>
          {call.snapshot.error && (
            <p
              className="mx-auto mt-2 max-w-2xl text-center text-xs leading-5 text-rose-200"
              role="status"
            >
              {call.snapshot.error}
            </p>
          )}
        </footer>
      </div>
    </main>
  );
}

function WorkspacePanel({
  workspace,
  description,
  session,
  collaboration,
}: {
  workspace: { id: WorkspaceId; label: string; icon: LucideIcon };
  description: string;
  session: ReturnType<typeof useCallSession>["workspaceSession"];
  collaboration: ReturnType<typeof useCallSession>["collaborationSnapshot"];
}) {
  const Icon = workspace.icon;
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      {workspace.id !== "notes" && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2 text-sm font-medium text-slate-200">
            <Icon className="text-violet-200" size={17} /> {workspace.label}
          </div>
          <span className="inline-flex items-center gap-2 text-xs text-slate-500">
            <span className="size-1.5 rounded-full bg-emerald-400" /> Shared
            workspace
          </span>
        </div>
      )}
      {workspace.id === "notes" ? (
        session ? (
          <Suspense
            fallback={
              <div className="grid flex-1 place-items-center p-6 text-sm text-slate-400">
                Loading shared notes…
              </div>
            }
          >
            <NotesEditor session={session} collaboration={collaboration} />
          </Suspense>
        ) : (
          <div className="grid flex-1 place-items-center p-6 text-sm text-slate-400">
            Preparing shared notes…
          </div>
        )
      ) : workspace.id === "code" && session ? (
        <Suspense
          fallback={
            <div className="grid flex-1 place-items-center p-6 text-sm text-slate-400">
              Loading shared code editor…
            </div>
          }
        >
          <CodeEditor
            session={session}
            collaborationStatus={collaboration.status}
            collaborationError={collaboration.error}
          />
        </Suspense>
      ) : (
        <div className="grid flex-1 place-items-center p-6 text-center sm:p-10">
          <div className="max-w-sm">
            <div className="mx-auto grid size-14 place-items-center rounded-2xl border border-violet-300/15 bg-violet-300/[0.06] text-violet-200">
              <LayoutPanelTop size={23} />
            </div>
            <h2 className="mt-5 text-lg font-semibold text-white">
              {workspace.label} workspace
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              {description}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

function VideoTile({
  label,
  compact,
  displayMode,
  streamPresent,
  children,
}: {
  label: string;
  compact: boolean;
  displayMode: "standard" | "stage" | "picture-in-picture";
  streamPresent: boolean;
  children: React.ReactNode;
}) {
  const layoutClass =
    displayMode === "stage"
      ? "inset-0 z-0 h-full w-full min-h-0 aspect-auto rounded-2xl"
      : displayMode === "picture-in-picture"
        ? "bottom-36 right-4 z-10 size-[clamp(5.5rem,10vw,10.5rem)] rounded-full border-2 border-white/80 shadow-2xl sm:bottom-24 sm:right-6"
        : compact
          ? "h-full min-h-0"
          : "";
  const positionClass = displayMode === "standard" ? "relative" : "absolute";
  const aspectClass =
    displayMode === "stage" || compact
      ? "aspect-auto"
      : displayMode === "picture-in-picture"
        ? "aspect-square"
        : "aspect-video";

  return (
    <div
      className={`${positionClass} ${aspectClass} min-w-0 overflow-hidden border border-white/10 bg-[#191922] ${displayMode === "picture-in-picture" ? "rounded-full" : "rounded-2xl"} ${layoutClass}`}
      aria-label={`${label} video tile${streamPresent ? ", video available" : ", video unavailable"}`}
    >
      {children}
    </div>
  );
}

function VideoPlaceholder({
  icon: Icon,
  text,
}: {
  icon: LucideIcon;
  text: string;
}) {
  return (
    <div className="absolute inset-0 grid place-content-center justify-items-center gap-3 px-5 text-center text-sm text-slate-400">
      <div className="grid size-12 place-items-center rounded-full bg-white/[0.06] text-violet-200">
        <Icon size={21} />
      </div>
      <span>{text}</span>
    </div>
  );
}

function TileBadge({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`absolute bottom-3 left-3 rounded-lg border border-white/10 bg-black/60 px-3 py-1.5 text-xs font-medium text-white backdrop-blur ${className}`}
    >
      {children}
    </span>
  );
}

function ControlButton({
  label,
  ariaLabel,
  active,
  onClick,
  icon: Icon,
}: {
  label: string;
  ariaLabel: string;
  active: boolean;
  onClick: () => void;
  icon: LucideIcon;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      aria-pressed={!active}
      className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-2 py-3 text-xs font-medium text-slate-200 transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-200 sm:w-auto sm:px-5 sm:text-sm"
    >
      <Icon size={17} /> {label}
    </button>
  );
}
