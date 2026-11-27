import { io, type Socket } from "socket.io-client";

export type CallStatus =
  | "idle"
  | "requesting"
  | "joining"
  | "waiting"
  | "connecting"
  | "connected"
  | "reconnecting"
  | "disconnected"
  | "full"
  | "failed";

export interface CallSnapshot {
  callStatus: CallStatus;
  signalingConnected: boolean;
  participantCount: number;
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  microphoneEnabled: boolean;
  cameraEnabled: boolean;
  error: string | null;
}

interface JoinSessionResult {
  status: "waiting" | "connected" | "full";
  participantCount: number;
  peerId?: string;
  shouldOffer: boolean;
  iceServers?: RTCIceServer[];
}

type IncomingSignal =
  | {
      type: "description";
      description: RTCSessionDescriptionInit;
    }
  | { type: "candidate"; candidate: RTCIceCandidateInit | null };

export const initialCallSnapshot: CallSnapshot = {
  callStatus: "idle",
  signalingConnected: false,
  participantCount: 0,
  localStream: null,
  remoteStream: null,
  microphoneEnabled: true,
  cameraEnabled: true,
  error: null,
};

export class CallSession {
  private readonly socket: Socket;
  private readonly onChange: (snapshot: CallSnapshot) => void;
  private snapshot: CallSnapshot = initialCallSnapshot;
  private localStream: MediaStream | null = null;
  private remoteStream: MediaStream | null = null;
  private peerConnection: RTCPeerConnection | null = null;
  private peerId: string | null = null;
  private readonly peerListeners = new Set<(peerId: string | null) => void>();
  private iceServers: RTCIceServer[] = [];
  private queuedCandidates: (RTCIceCandidateInit | null)[] = [];
  private queuedSignals: { from: string; message: IncomingSignal }[] = [];
  private wantsCall = false;
  private joinedSession = false;
  private joinInFlight = false;
  private joinAttempt = 0;
  private destroyed = false;

  constructor(onChange: (snapshot: CallSnapshot) => void) {
    this.onChange = onChange;
    const signalingUrl = import.meta.env.VITE_SIGNALING_URL?.trim();
    this.socket = io(signalingUrl || undefined, {
      path: "/socket.io",
      reconnection: true,
    });

    this.socket.on("connect", this.handleConnect);
    this.socket.on("disconnect", this.handleDisconnect);
    this.socket.on("connect_error", this.handleConnectError);
    this.socket.on("session:peer-joined", this.handlePeerJoined);
    this.socket.on("session:peer-left", this.handlePeerLeft);
    this.socket.on("webrtc:signal", this.handleSignal);
  }

  async join() {
    if (this.destroyed || this.wantsCall) return;

    if (!navigator.mediaDevices?.getUserMedia) {
      this.update({
        callStatus: "failed",
        error:
          "Camera and microphone access requires HTTPS or localhost in a supported browser.",
      });
      return;
    }

    this.wantsCall = true;
    this.update({ callStatus: "requesting", error: null });

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: true,
      });
    } catch (error) {
      if (!this.wantsCall || this.destroyed) return;
      this.wantsCall = false;
      const name = error instanceof DOMException ? error.name : "MediaError";
      this.update({
        callStatus: "failed",
        error:
          name === "NotAllowedError"
            ? "Camera or microphone permission was denied. Allow both in your browser settings, then try again."
            : name === "NotFoundError"
              ? "No camera or microphone was found. Connect a device and try again."
              : `Could not start camera and microphone (${name}). Check browser permissions and device availability.`,
      });
      return;
    }

    if (!this.wantsCall || this.destroyed) {
      stream.getTracks().forEach((track) => track.stop());
      return;
    }

    this.localStream = stream;
    this.update({
      localStream: stream,
      microphoneEnabled: stream.getAudioTracks().some((track) => track.enabled),
      cameraEnabled: stream.getVideoTracks().some((track) => track.enabled),
      callStatus: this.socket.connected ? "joining" : "reconnecting",
    });

    if (this.socket.connected) void this.joinSession();
  }

  getSocket() {
    return this.socket;
  }

  onPeerChange(listener: (peerId: string | null) => void) {
    this.peerListeners.add(listener);
    listener(this.peerId);
    return () => this.peerListeners.delete(listener);
  }

  toggleMicrophone() {
    if (!this.localStream) return;
    const tracks = this.localStream.getAudioTracks();
    const enabled = tracks.some((track) => !track.enabled);
    tracks.forEach((track) => {
      track.enabled = enabled;
    });
    this.update({ microphoneEnabled: enabled });
  }

  toggleCamera() {
    if (!this.localStream) return;
    const tracks = this.localStream.getVideoTracks();
    const enabled = tracks.some((track) => !track.enabled);
    tracks.forEach((track) => {
      track.enabled = enabled;
    });
    this.update({ cameraEnabled: enabled });
  }

  leave() {
    const shouldLeaveServer = this.joinedSession || this.joinInFlight;
    this.wantsCall = false;
    this.joinAttempt += 1;
    if (shouldLeaveServer && this.socket.connected) {
      this.socket.emit("session:leave");
    }
    this.joinedSession = false;
    this.joinInFlight = false;
    this.closePeerConnection();
    this.queuedSignals = [];
    this.stopLocalStream();
    this.setPeerId(null);
    this.update({
      callStatus: "idle",
      participantCount: 0,
      localStream: null,
      remoteStream: null,
      microphoneEnabled: true,
      cameraEnabled: true,
      error: null,
    });
  }

  destroy() {
    if (this.destroyed) return;
    const shouldLeaveServer = this.joinedSession || this.joinInFlight;
    this.destroyed = true;
    this.wantsCall = false;
    this.joinAttempt += 1;
    this.setPeerId(null);
    if (shouldLeaveServer && this.socket.connected) {
      this.socket.emit("session:leave");
    }
    this.socket.off("connect", this.handleConnect);
    this.socket.off("disconnect", this.handleDisconnect);
    this.socket.off("connect_error", this.handleConnectError);
    this.socket.off("session:peer-joined", this.handlePeerJoined);
    this.socket.off("session:peer-left", this.handlePeerLeft);
    this.socket.off("webrtc:signal", this.handleSignal);
    this.peerListeners.clear();
    this.socket.disconnect();
    this.closePeerConnection();
    this.stopLocalStream();
  }

  private readonly handleConnect = () => {
    this.update({
      signalingConnected: true,
      callStatus: this.wantsCall ? this.snapshot.callStatus : "idle",
      error: null,
    });
    if (this.wantsCall && this.localStream) void this.joinSession();
  };

  private readonly handleDisconnect = () => {
    this.joinAttempt += 1;
    this.joinInFlight = false;
    this.joinedSession = false;
    this.setPeerId(null);
    this.closePeerConnection();
    this.queuedSignals = [];
    this.update({
      signalingConnected: false,
      participantCount: this.wantsCall ? 1 : 0,
      callStatus: this.wantsCall ? "reconnecting" : "disconnected",
      error: this.wantsCall ? "Signaling disconnected. Reconnecting…" : null,
    });
  };

  private readonly handleConnectError = () => {
    this.update({
      signalingConnected: false,
      callStatus: this.wantsCall ? "reconnecting" : "disconnected",
      error: this.wantsCall
        ? "Could not reach the signaling service. Retrying…"
        : "Could not reach the signaling service. Check that the app is running.",
    });
  };

  private readonly handlePeerJoined = (event: {
    peerId: string;
    participantCount: number;
    shouldOffer: boolean;
  }) => {
    if (!this.wantsCall || !this.localStream) return;
    this.setPeerId(event.peerId);
    this.update({
      participantCount: event.participantCount,
      callStatus: "connecting",
      error: null,
    });
    void this.createPeerConnection(event.shouldOffer).then(() => {
      this.flushQueuedSignals(event.peerId);
    });
  };

  private readonly handlePeerLeft = (event: {
    peerId: string;
    participantCount: number;
  }) => {
    if (event.peerId !== this.peerId) return;
    this.setPeerId(null);
    this.closePeerConnection();
    this.queuedSignals = [];
    this.update({
      participantCount: event.participantCount,
      callStatus: this.wantsCall ? "waiting" : "idle",
      error: null,
    });
  };

  private readonly handleSignal = (event: {
    from: string;
    message: IncomingSignal;
  }) => {
    if (!this.wantsCall) return;
    if (!this.peerId) {
      if (this.queuedSignals.length < 64) this.queuedSignals.push(event);
      return;
    }
    if (event.from !== this.peerId) return;
    void this.receiveSignal(event.message);
  };

  private flushQueuedSignals(peerId: string) {
    const queued = this.queuedSignals;
    this.queuedSignals = [];
    for (const event of queued) {
      if (event.from === peerId) void this.receiveSignal(event.message);
    }
  }

  private async joinSession() {
    if (
      !this.wantsCall ||
      !this.localStream ||
      !this.socket.connected ||
      this.joinInFlight ||
      this.destroyed
    ) {
      return;
    }

    this.joinInFlight = true;
    const attempt = ++this.joinAttempt;
    this.update({ callStatus: "joining", error: null });
    try {
      const result = await this.emitJoin();
      if (attempt !== this.joinAttempt || this.destroyed) return;

      if (!this.wantsCall) {
        if (result.status !== "full") this.socket.emit("session:leave");
        return;
      }

      if (result.status === "full") {
        this.wantsCall = false;
        this.joinedSession = false;
        this.closePeerConnection();
        this.stopLocalStream();
        this.update({
          callStatus: "full",
          participantCount: result.participantCount,
          localStream: null,
          remoteStream: null,
          error: "Session is full. Try again when a participant leaves.",
        });
        return;
      }

      this.joinedSession = true;
      this.setPeerId(result.peerId ?? null);
      this.iceServers = result.iceServers?.length
        ? result.iceServers
        : [{ urls: "stun:stun.l.google.com:19302" }];
      this.update({ participantCount: result.participantCount, error: null });

      if (result.status === "waiting") {
        this.closePeerConnection();
        this.update({ callStatus: "waiting", participantCount: 1 });
      } else {
        this.update({ callStatus: "connecting" });
        await this.createPeerConnection(result.shouldOffer);
        if (result.peerId) this.flushQueuedSignals(result.peerId);
      }
    } catch (error) {
      if (attempt !== this.joinAttempt || !this.wantsCall || this.destroyed)
        return;
      this.update({
        callStatus: this.socket.connected ? "failed" : "reconnecting",
        error:
          error instanceof Error
            ? error.message
            : "Could not join the teaching session. Try again.",
      });
    } finally {
      if (attempt === this.joinAttempt) this.joinInFlight = false;
    }
  }

  private emitJoin() {
    return new Promise<JoinSessionResult>((resolve, reject) => {
      const timeoutId = window.setTimeout(() => {
        reject(new Error("The signaling service did not respond. Try again."));
      }, 10_000);

      this.socket.emit("session:join", (result: JoinSessionResult) => {
        window.clearTimeout(timeoutId);
        resolve(result);
      });
    });
  }

  private async createPeerConnection(shouldOffer: boolean) {
    if (!this.localStream || !this.peerId || this.destroyed) return;
    if (
      this.peerConnection &&
      this.peerConnection.signalingState !== "closed"
    ) {
      return;
    }

    const connection = new RTCPeerConnection({ iceServers: this.iceServers });
    this.peerConnection = connection;
    this.queuedCandidates = [];
    this.localStream.getTracks().forEach((track) => {
      connection.addTrack(track, this.localStream!);
    });

    connection.ontrack = (event) => {
      if (event.streams[0]) {
        this.remoteStream = event.streams[0];
      } else {
        if (!this.remoteStream) this.remoteStream = new MediaStream();
        if (
          !this.remoteStream
            .getTracks()
            .some((track) => track.id === event.track.id)
        ) {
          this.remoteStream.addTrack(event.track);
        }
      }
      this.update({ remoteStream: this.remoteStream });
    };

    connection.onicecandidate = (event) => {
      if (!event.candidate || !this.peerId || !this.socket.connected) return;
      this.socket.emit("webrtc:signal", {
        type: "candidate",
        candidate: event.candidate.toJSON(),
      });
    };

    connection.onconnectionstatechange = () => {
      if (connection !== this.peerConnection) return;
      if (connection.connectionState === "connected") {
        this.update({ callStatus: "connected", error: null });
      } else if (connection.connectionState === "disconnected") {
        this.update({
          callStatus: "reconnecting",
          error: "Peer connection interrupted. Waiting for it to recover…",
        });
      } else if (connection.connectionState === "failed") {
        this.update({
          callStatus: "failed",
          error:
            "Could not connect directly. Leave and rejoin to try again; this network may require TURN relay configuration.",
        });
      }
    };

    if (!shouldOffer) return;

    try {
      await connection.setLocalDescription(await connection.createOffer());
      if (connection !== this.peerConnection || !connection.localDescription)
        return;
      this.socket.emit("webrtc:signal", {
        type: "description",
        description: connection.localDescription.toJSON(),
      });
    } catch (error) {
      this.update({
        callStatus: "failed",
        error:
          error instanceof Error
            ? `Could not start the peer connection: ${error.message}`
            : "Could not start the peer connection.",
      });
    }
  }

  private async receiveSignal(signal: IncomingSignal) {
    let connection = this.peerConnection;
    if (!connection && signal.type === "description" && this.localStream) {
      await this.createPeerConnection(false);
      connection = this.peerConnection;
    }
    if (!connection) return;

    try {
      if (signal.type === "candidate") {
        if (connection.remoteDescription) {
          await connection.addIceCandidate(signal.candidate);
        } else {
          this.queuedCandidates.push(signal.candidate);
        }
        return;
      }

      await connection.setRemoteDescription(signal.description);
      await this.flushQueuedCandidates(connection);

      if (signal.description.type === "offer") {
        await connection.setLocalDescription(await connection.createAnswer());
        if (connection !== this.peerConnection || !connection.localDescription)
          return;
        this.socket.emit("webrtc:signal", {
          type: "description",
          description: connection.localDescription.toJSON(),
        });
      }
    } catch (error) {
      this.update({
        callStatus: "failed",
        error:
          error instanceof Error
            ? `Could not negotiate the call: ${error.message}`
            : "Could not negotiate the call.",
      });
    }
  }

  private async flushQueuedCandidates(connection: RTCPeerConnection) {
    const pending = this.queuedCandidates;
    this.queuedCandidates = [];
    for (const candidate of pending) {
      await connection.addIceCandidate(candidate);
    }
  }

  private closePeerConnection() {
    const connection = this.peerConnection;
    this.peerConnection = null;
    this.queuedCandidates = [];
    if (connection) {
      connection.ontrack = null;
      connection.onicecandidate = null;
      connection.onconnectionstatechange = null;
      connection.close();
    }
    this.remoteStream = null;
    this.update({ remoteStream: null });
  }

  private stopLocalStream() {
    this.localStream?.getTracks().forEach((track) => track.stop());
    this.localStream = null;
  }

  private setPeerId(peerId: string | null) {
    if (this.peerId === peerId) return;
    this.peerId = peerId;
    this.peerListeners.forEach((listener) => listener(peerId));
  }

  private update(patch: Partial<CallSnapshot>) {
    if (this.destroyed) return;
    this.snapshot = { ...this.snapshot, ...patch };
    this.onChange(this.snapshot);
  }
}
