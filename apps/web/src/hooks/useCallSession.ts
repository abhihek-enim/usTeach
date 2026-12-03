import { useEffect, useRef, useState } from "react";
import type {
  CollaborationSnapshot,
  SharedWorkspaceSession,
} from "@/lib/collaboration/SharedWorkspaceSession";
import {
  CallSession,
  initialCallSnapshot,
  type CallSnapshot,
} from "@/lib/webrtc/CallSession";

export function useCallSession() {
  const [snapshot, setSnapshot] = useState<CallSnapshot>(initialCallSnapshot);
  const [workspaceSession, setWorkspaceSession] =
    useState<SharedWorkspaceSession | null>(null);
  const [collaborationSnapshot, setCollaborationSnapshot] =
    useState<CollaborationSnapshot>({ status: "offline", error: null });
  const sessionRef = useRef<CallSession | null>(null);
  const workspaceSessionRef = useRef<SharedWorkspaceSession | null>(null);

  useEffect(() => {
    let mounted = true;
    const session = new CallSession(setSnapshot);
    sessionRef.current = session;
    void import("@/lib/collaboration/SharedWorkspaceSession")
      .then(({ SharedWorkspaceSession }) => {
        if (!mounted) return;
        const workspaceSession = new SharedWorkspaceSession(
          session.getSocket(),
          session,
          setCollaborationSnapshot,
        );
        workspaceSessionRef.current = workspaceSession;
        setWorkspaceSession(workspaceSession);
      })
      .catch(() => {
        if (!mounted) return;
        setCollaborationSnapshot({
          status: "error",
          error: "Shared notes could not be initialized. Reload to try again.",
        });
      });
    return () => {
      mounted = false;
      sessionRef.current = null;
      setWorkspaceSession(null);
      workspaceSessionRef.current?.destroy();
      workspaceSessionRef.current = null;
      session.destroy();
    };
  }, []);

  return {
    snapshot,
    workspaceSession,
    collaborationSnapshot,
    join: () => sessionRef.current?.join(),
    leave: () => sessionRef.current?.leave(),
    reconnectMedia: () => sessionRef.current?.reconnectMedia(),
    toggleMicrophone: () => sessionRef.current?.toggleMicrophone(),
    toggleCamera: () => sessionRef.current?.toggleCamera(),
  };
}
