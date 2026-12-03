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

export type NetworkQuality = "unknown" | "good" | "fair" | "poor";
export type VideoQuality = "high" | "medium" | "low" | "paused";

export interface CallSnapshot {
  callStatus: CallStatus;
  signalingConnected: boolean;
  peerReconnecting: boolean;
  participantCount: number;
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  microphoneEnabled: boolean;
  cameraEnabled: boolean;
  networkQuality: NetworkQuality;
  videoQuality: VideoQuality;
  error: string | null;
}

interface JoinSessionResult {
  status: "waiting" | "connected" | "full";
  participantCount: number;
  peerId?: string;
  peerParticipantId?: string;
  polite?: boolean;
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
  peerReconnecting: false,
  participantCount: 0,
  localStream: null,
  remoteStream: null,
  microphoneEnabled: true,
  cameraEnabled: true,
  networkQuality: "unknown",
  videoQuality: "high",
  error: null,
};

interface PendingSignal {
  from: string;
  message: IncomingSignal;
}

function makeParticipantToken() {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join(
    "",
  );
}

const videoProfiles: Record<
  VideoQuality,
  { maxBitrate: number; scale: number; maxFramerate: number }
> = {
  high: { maxBitrate: 900_000, scale: 1, maxFramerate: 24 },
  medium: { maxBitrate: 500_000, scale: 1.5, maxFramerate: 20 },
  low: { maxBitrate: 250_000, scale: 2, maxFramerate: 15 },
  paused: { maxBitrate: 120_000, scale: 2.5, maxFramerate: 10 },
};

const qualityRank: Record<VideoQuality, number> = {
  high: 0,
  medium: 1,
  low: 2,
  paused: 3,
};

export class CallSession {
  private readonly socket: Socket;
  private readonly onChange: (snapshot: CallSnapshot) => void;
  private snapshot: CallSnapshot = initialCallSnapshot;
  private localStream: MediaStream | null = null;
  private remoteStream: MediaStream | null = null;
  private peerConnection: RTCPeerConnection | null = null;
  private peerId: string | null = null;
  private peerParticipantId: string | null = null;
  private readonly peerListeners = new Set<(peerId: string | null) => void>();
  private iceServers: RTCIceServer[] = [];
  private queuedCandidates: (RTCIceCandidateInit | null)[] = [];
  private queuedSignals: PendingSignal[] = [];
  private outgoingSignals: IncomingSignal[] = [];
  private participantToken = makeParticipantToken();
  private polite = false;
  private makingOffer = false;
  private ignoreOffer = false;
  private isSettingRemoteAnswerPending = false;
  private negotiationPending = false;
  private iceRestartPending = false;
  private restartAttempts = 0;
  private connectionRebuilds = 0;
  private disconnectedTimer: number | null = null;
  private restartTimer: number | null = null;
  private statsTimer: number | null = null;
  private poorSamples = 0;
  private fairSamples = 0;
  private goodSamples = 0;
  private lastReceivedLoss: {
    packetsLost: number;
    packetsReceived: number;
  } | null = null;
  private videoSender: RTCRtpSender | null = null;
  private videoTrack: MediaStreamTrack | null = null;
  private networkPausedVideo = false;
  private statsInFlight = false;
  private lastOutboundSample: { bytes: number; timestamp: number } | null =
    null;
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
      auth: { participantToken: this.participantToken },
    });

    this.socket.on("connect", this.handleConnect);
    this.socket.on("disconnect", this.handleDisconnect);
    this.socket.on("connect_error", this.handleConnectError);
    this.socket.on("session:peer-joined", this.handlePeerJoined);
    this.socket.on("session:peer-resumed", this.handlePeerResumed);
    this.socket.on(
      "session:peer-temporarily-disconnected",
      this.handlePeerTemporarilyDisconnected,
    );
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
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          channelCount: { ideal: 1 },
        },
        video: {
          width: { ideal: 1280, max: 1280 },
          height: { ideal: 720, max: 720 },
          frameRate: { ideal: 24, max: 30 },
        },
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
    if (this.peerConnection) void this.applyVideoProfile(this.peerConnection);
  }

  reconnectMedia() {
    if (!this.wantsCall || !this.localStream || this.destroyed) return;
    this.restartAttempts = 0;
    this.connectionRebuilds = 0;
    this.clearRecoveryTimers();
    if (this.peerConnection) {
      this.rebuildPeerConnection();
    } else if (this.socket.connected) {
      void this.joinSession();
    }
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
    this.clearRecoveryTimers();
    this.outgoingSignals = [];
    this.closePeerConnection();
    this.queuedSignals = [];
    this.stopLocalStream();
    this.setPeerId(null);
    this.setPeerParticipantId(null);
    this.update({
      callStatus: "idle",
      peerReconnecting: false,
      participantCount: 0,
      localStream: null,
      remoteStream: null,
      microphoneEnabled: true,
      cameraEnabled: true,
      networkQuality: "unknown",
      videoQuality: "high",
      error: null,
    });
  }

  destroy() {
    if (this.destroyed) return;
    const shouldLeaveServer = this.joinedSession || this.joinInFlight;
    this.destroyed = true;
    this.wantsCall = false;
    this.joinAttempt += 1;
    this.clearRecoveryTimers();
    this.setPeerId(null);
    if (shouldLeaveServer && this.socket.connected) {
      this.socket.emit("session:leave");
    }
    this.socket.off("connect", this.handleConnect);
    this.socket.off("disconnect", this.handleDisconnect);
    this.socket.off("connect_error", this.handleConnectError);
    this.socket.off("session:peer-joined", this.handlePeerJoined);
    this.socket.off("session:peer-resumed", this.handlePeerResumed);
    this.socket.off(
      "session:peer-temporarily-disconnected",
      this.handlePeerTemporarilyDisconnected,
    );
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
      callStatus: this.wantsCall
        ? this.peerConnection?.connectionState === "connected"
          ? "connected"
          : "reconnecting"
        : "idle",
      error: this.wantsCall ? "Restoring call signaling…" : null,
    });
    if (this.wantsCall && this.localStream) void this.joinSession();
  };

  private readonly handleDisconnect = () => {
    this.joinAttempt += 1;
    this.joinInFlight = false;
    this.joinedSession = false;
    const mediaStillConnected =
      this.peerConnection?.connectionState === "connected";
    this.update({
      signalingConnected: false,
      participantCount: this.wantsCall ? 1 : 0,
      callStatus: this.wantsCall
        ? mediaStillConnected
          ? "connected"
          : "reconnecting"
        : "disconnected",
      error: this.wantsCall
        ? mediaStillConnected
          ? "Signaling is reconnecting; your media call is still active."
          : "Signaling disconnected. Reconnecting…"
        : null,
    });
  };

  private readonly handleConnectError = () => {
    this.update({
      signalingConnected: false,
      callStatus:
        this.wantsCall && this.peerConnection?.connectionState === "connected"
          ? "connected"
          : this.wantsCall
            ? "reconnecting"
            : "disconnected",
      error: this.wantsCall
        ? this.peerConnection?.connectionState === "connected"
          ? "Signaling is reconnecting; your media call is still active."
          : "Could not reach the signaling service. Retrying…"
        : "Could not reach the signaling service. Check that the app is running.",
    });
  };

  private readonly handlePeerJoined = (event: {
    peerId: string;
    peerParticipantId?: string;
    participantCount: number;
    polite?: boolean;
    shouldOffer: boolean;
  }) => {
    if (!this.wantsCall || !this.localStream) return;
    this.setRemotePeer(event.peerId, event.peerParticipantId);
    this.polite = event.polite ?? !event.shouldOffer;
    this.update({
      participantCount: event.participantCount,
      peerReconnecting: false,
      callStatus:
        this.peerConnection?.connectionState === "connected"
          ? "connected"
          : "connecting",
      error: null,
    });
    void this.ensurePeerConnection().then(() => {
      this.flushQueuedSignals(event.peerId);
      this.runPendingIceRestart();
      this.flushNegotiation();
    });
  };

  private readonly handlePeerResumed = (event: {
    peerId: string;
    peerParticipantId: string;
    participantCount: number;
    polite?: boolean;
    shouldOffer: boolean;
  }) => {
    if (!this.wantsCall || !this.localStream) return;
    this.setRemotePeer(event.peerId, event.peerParticipantId);
    this.polite = event.polite ?? !event.shouldOffer;
    this.update({
      participantCount: event.participantCount,
      peerReconnecting: false,
      callStatus:
        this.peerConnection?.connectionState === "connected"
          ? "connected"
          : "reconnecting",
      error:
        this.peerConnection?.connectionState === "connected"
          ? null
          : "Other participant reconnected. Restoring media…",
    });
    void this.ensurePeerConnection().then(() => {
      this.flushQueuedSignals(event.peerId);
      this.runPendingIceRestart();
      this.flushNegotiation();
    });
  };

  private readonly handlePeerTemporarilyDisconnected = (event: {
    peerId: string;
    peerParticipantId?: string;
    participantCount: number;
    graceMs: number;
  }) => {
    if (
      event.peerId !== this.peerId ||
      (event.peerParticipantId &&
        event.peerParticipantId !== this.peerParticipantId)
    ) {
      return;
    }
    this.update({
      participantCount: event.participantCount,
      peerReconnecting: true,
      error:
        this.peerConnection?.connectionState === "connected"
          ? "The other participant lost signaling; your media may continue while they reconnect."
          : "The other participant is reconnecting. Keeping your call ready…",
    });
  };

  private readonly handlePeerLeft = (event: {
    peerId: string;
    participantCount: number;
  }) => {
    if (event.peerId !== this.peerId) return;
    this.setPeerId(null);
    this.setPeerParticipantId(null);
    this.clearRecoveryTimers();
    this.closePeerConnection();
    this.queuedSignals = [];
    this.update({
      participantCount: event.participantCount,
      peerReconnecting: false,
      callStatus: this.wantsCall ? "waiting" : "idle",
      error: this.wantsCall
        ? "The other participant left. Waiting for someone to rejoin…"
        : null,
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
      if (result.peerId) {
        this.setRemotePeer(result.peerId, result.peerParticipantId);
      } else {
        this.setPeerId(null);
      }
      this.polite = result.polite ?? !result.shouldOffer;
      this.iceServers = result.iceServers?.length
        ? result.iceServers
        : [{ urls: "stun:stun.l.google.com:19302" }];
      this.update({ participantCount: result.participantCount, error: null });

      if (result.status === "waiting") {
        this.update({ callStatus: "waiting", participantCount: 1 });
      } else {
        this.update({
          callStatus:
            this.peerConnection?.connectionState === "connected"
              ? "connected"
              : "connecting",
        });
        await this.ensurePeerConnection();
        if (result.peerId) this.flushQueuedSignals(result.peerId);
        this.flushOutgoingSignals();
        this.flushNegotiation();
        if (this.iceRestartPending && this.peerConnection) {
          this.iceRestartPending = false;
          this.requestIceRestart(this.peerConnection);
        } else if (
          this.peerConnection &&
          ["disconnected", "failed"].includes(
            this.peerConnection.iceConnectionState,
          )
        ) {
          this.requestIceRestart(this.peerConnection);
        }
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

  private async ensurePeerConnection() {
    if (!this.localStream || !this.peerId || this.destroyed) return;
    if (
      this.peerConnection &&
      this.peerConnection.signalingState !== "closed"
    ) {
      if (this.peerConnection.iceConnectionState === "failed") {
        this.requestIceRestart(this.peerConnection);
      }
      return;
    }

    const connection = new RTCPeerConnection({ iceServers: this.iceServers });
    this.peerConnection = connection;
    this.queuedCandidates = [];
    this.makingOffer = false;
    this.ignoreOffer = false;
    this.isSettingRemoteAnswerPending = false;
    this.lastReceivedLoss = null;
    this.lastOutboundSample = null;
    this.poorSamples = 0;
    this.fairSamples = 0;
    this.goodSamples = 0;
    this.update({ networkQuality: "unknown" });
    connection.onnegotiationneeded = () => {
      if (!this.socket.connected || !this.joinedSession || !this.peerId) {
        this.negotiationPending = true;
        return;
      }
      if (this.makingOffer || connection.signalingState !== "stable") {
        this.negotiationPending = true;
        return;
      }
      void this.negotiate(connection);
    };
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
      if (!this.peerId) return;
      this.sendSignal({
        type: "candidate",
        candidate: event.candidate?.toJSON() ?? null,
      });
    };

    connection.onsignalingstatechange = () => {
      if (connection.signalingState === "stable") this.flushNegotiation();
    };

    connection.onconnectionstatechange = () => {
      if (connection !== this.peerConnection) return;
      if (connection.connectionState === "connected") {
        this.clearRecoveryTimers();
        this.restartAttempts = 0;
        this.connectionRebuilds = 0;
        this.update({
          callStatus: "connected",
          error: this.snapshot.signalingConnected
            ? null
            : "Media is connected; signaling is reconnecting.",
        });
      } else if (connection.connectionState === "disconnected") {
        this.update({
          callStatus: "reconnecting",
          error: "Call interrupted. Trying to restore the media connection…",
        });
      } else if (connection.connectionState === "failed") {
        this.requestIceRestart(connection);
      }
    };

    connection.oniceconnectionstatechange = () => {
      if (connection !== this.peerConnection) return;
      if (["connected", "completed"].includes(connection.iceConnectionState)) {
        this.clearRecoveryTimers();
        this.restartAttempts = 0;
        this.connectionRebuilds = 0;
        this.update({
          callStatus: "connected",
          error: this.snapshot.signalingConnected
            ? null
            : "Media is connected; signaling is reconnecting.",
        });
      } else if (connection.iceConnectionState === "disconnected") {
        this.scheduleIceRestart(connection, 6_000);
      } else if (connection.iceConnectionState === "failed") {
        this.scheduleIceRestart(connection, 0);
      }
    };

    this.localStream.getTracks().forEach((track) => {
      connection.addTrack(track, this.localStream!);
    });
    this.videoTrack = this.localStream.getVideoTracks()[0] ?? null;
    const videoSender = connection
      .getSenders()
      .find((sender) => sender.track?.kind === "video");
    this.videoSender = videoSender ?? null;
    if (videoSender) {
      try {
        const parameters = videoSender.getParameters();
        parameters.degradationPreference = "balanced";
        await videoSender.setParameters(parameters);
      } catch {
        // Some mobile browsers expose but do not accept this optional hint.
      }
      await this.applyVideoProfile(connection);
    }

    this.startStatsMonitor(connection);
  }

  private sendSignal(message: IncomingSignal) {
    if (!this.socket.connected || !this.joinedSession || !this.peerId) {
      if (this.outgoingSignals.length < 128) this.outgoingSignals.push(message);
      return;
    }
    this.socket.emit("webrtc:signal", message);
  }

  private flushOutgoingSignals() {
    if (!this.socket.connected || !this.joinedSession || !this.peerId) return;
    const connection = this.peerConnection;
    const pending = this.outgoingSignals;
    this.outgoingSignals = [];
    for (const message of pending) {
      if (message.type === "candidate") {
        const ufrag = message.candidate?.usernameFragment;
        const localSdp = connection?.localDescription?.sdp;
        if (ufrag && localSdp && !localSdp.includes(`a=ice-ufrag:${ufrag}`)) {
          continue;
        }
      }
      this.socket.emit("webrtc:signal", message);
    }
  }

  private flushNegotiation() {
    if (
      !this.negotiationPending ||
      !this.peerConnection ||
      !this.socket.connected ||
      !this.joinedSession ||
      !this.peerId
    ) {
      return;
    }
    this.negotiationPending = false;
    void this.negotiate(this.peerConnection);
  }

  private runPendingIceRestart() {
    const connection = this.peerConnection;
    if (!this.iceRestartPending || !connection) return;
    this.iceRestartPending = false;
    if (
      connection.iceConnectionState !== "connected" &&
      connection.iceConnectionState !== "completed"
    ) {
      this.requestIceRestart(connection);
    }
  }

  private async negotiate(connection: RTCPeerConnection) {
    if (
      connection !== this.peerConnection ||
      connection.signalingState === "closed"
    ) {
      return;
    }
    if (this.makingOffer || connection.signalingState !== "stable") {
      this.negotiationPending = true;
      return;
    }
    if (!this.socket.connected || !this.joinedSession || !this.peerId) {
      this.negotiationPending = true;
      return;
    }

    try {
      this.makingOffer = true;
      await connection.setLocalDescription();
      if (connection !== this.peerConnection || !connection.localDescription)
        return;
      this.sendSignal({
        type: "description",
        description: connection.localDescription.toJSON(),
      });
    } catch (error) {
      this.update({
        callStatus: "reconnecting",
        error:
          error instanceof Error
            ? `Negotiation retry needed: ${error.message}`
            : "Negotiation retry needed.",
      });
      this.negotiationPending = true;
    } finally {
      this.makingOffer = false;
    }
  }

  private async receiveSignal(signal: IncomingSignal) {
    let connection = this.peerConnection;
    if (!connection && signal.type === "description" && this.localStream) {
      await this.ensurePeerConnection();
      connection = this.peerConnection;
    }
    if (!connection) return;

    try {
      if (signal.type === "candidate") {
        if (this.ignoreOffer) return;
        if (connection.remoteDescription) {
          await connection.addIceCandidate(signal.candidate);
        } else {
          if (this.queuedCandidates.length < 128) {
            this.queuedCandidates.push(signal.candidate);
          }
        }
        return;
      }

      const offerCollision =
        signal.description.type === "offer" &&
        (this.makingOffer ||
          (connection.signalingState !== "stable" &&
            !this.isSettingRemoteAnswerPending));
      this.ignoreOffer = !this.polite && offerCollision;
      if (this.ignoreOffer) return;

      this.isSettingRemoteAnswerPending = signal.description.type === "answer";
      await connection.setRemoteDescription(signal.description);
      this.isSettingRemoteAnswerPending = false;
      await this.flushQueuedCandidates(connection);

      if (signal.description.type === "offer") {
        await connection.setLocalDescription();
        if (connection !== this.peerConnection || !connection.localDescription)
          return;
        this.sendSignal({
          type: "description",
          description: connection.localDescription.toJSON(),
        });
      }
    } catch (error) {
      this.isSettingRemoteAnswerPending = false;
      this.update({
        callStatus: "reconnecting",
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
      try {
        await connection.addIceCandidate(candidate);
      } catch (error) {
        if (!this.ignoreOffer) throw error;
      }
    }
  }

  private scheduleIceRestart(connection: RTCPeerConnection, delayMs: number) {
    if (connection !== this.peerConnection || this.disconnectedTimer !== null)
      return;
    if (delayMs === 0) {
      this.requestIceRestart(connection);
      return;
    }
    this.disconnectedTimer = window.setTimeout(() => {
      this.disconnectedTimer = null;
      if (
        connection === this.peerConnection &&
        connection.iceConnectionState === "disconnected"
      ) {
        this.requestIceRestart(connection);
      }
    }, delayMs);
  }

  private requestIceRestart(connection: RTCPeerConnection) {
    if (
      connection !== this.peerConnection ||
      ["connected", "completed", "closed"].includes(
        connection.iceConnectionState,
      )
    ) {
      return;
    }
    if (!this.socket.connected || !this.joinedSession || !this.peerId) {
      this.iceRestartPending = true;
      this.update({
        callStatus: "reconnecting",
        error: "Waiting for signaling before restarting media…",
      });
      return;
    }
    if (this.restartTimer !== null) return;
    if (this.restartAttempts >= 3) {
      this.rebuildPeerConnection();
      return;
    }

    this.restartAttempts += 1;
    this.iceRestartPending = false;
    this.update({
      callStatus: "reconnecting",
      error: `Restoring media connection (attempt ${this.restartAttempts} of 3)…`,
    });
    try {
      connection.restartIce();
      this.negotiationPending = true;
      this.flushNegotiation();
    } catch {
      this.restartTimer = window.setTimeout(() => {
        this.restartTimer = null;
        this.requestIceRestart(connection);
      }, 2_000);
      return;
    }

    const retryDelay = [5_000, 8_000, 12_000][this.restartAttempts - 1];
    this.restartTimer = window.setTimeout(() => {
      this.restartTimer = null;
      if (
        connection === this.peerConnection &&
        !["connected", "completed", "closed"].includes(
          connection.iceConnectionState,
        )
      ) {
        this.requestIceRestart(connection);
      }
    }, retryDelay);
  }

  private rebuildPeerConnection() {
    if (!this.localStream || !this.peerId || this.destroyed) return;
    if (this.connectionRebuilds >= 1) {
      this.update({
        callStatus: "failed",
        error:
          "The call could not recover. Check the network, then choose Try reconnect. A TURN relay may be needed on this network.",
      });
      return;
    }

    this.connectionRebuilds += 1;
    this.clearRecoveryTimers();
    this.closePeerConnection();
    this.update({
      callStatus: "reconnecting",
      remoteStream: null,
      error: "Rebuilding the media connection…",
    });
    void this.ensurePeerConnection().then(() => {
      this.restartTimer = window.setTimeout(() => {
        this.restartTimer = null;
        if (this.peerConnection?.connectionState !== "connected") {
          this.update({
            callStatus: "failed",
            error:
              "The call could not recover. Check the network, then choose Try reconnect. A TURN relay may be needed on this network.",
          });
        }
      }, 15_000);
    });
  }

  private clearRecoveryTimers() {
    if (this.disconnectedTimer !== null) {
      window.clearTimeout(this.disconnectedTimer);
      this.disconnectedTimer = null;
    }
    if (this.restartTimer !== null) {
      window.clearTimeout(this.restartTimer);
      this.restartTimer = null;
    }
  }

  private startStatsMonitor(connection: RTCPeerConnection) {
    if (this.statsTimer !== null) window.clearInterval(this.statsTimer);
    this.statsTimer = window.setInterval(() => {
      void this.sampleNetwork(connection);
    }, 2_000);
    void this.sampleNetwork(connection);
  }

  private async sampleNetwork(connection: RTCPeerConnection) {
    if (
      connection !== this.peerConnection ||
      this.statsInFlight ||
      connection.connectionState === "closed"
    ) {
      return;
    }
    this.statsInFlight = true;
    try {
      const report = await connection.getStats();
      let lossRatio: number | null = null;
      let rttMs: number | null = null;
      let jitterMs: number | null = null;
      let availableBitrate: number | null = null;
      let receivedPackets: number | null = null;
      let lostPackets: number | null = null;
      let outboundBytes: number | null = null;
      let outboundTimestamp: number | null = null;

      report.forEach((entry) => {
        const stat = entry as unknown as Record<string, unknown>;
        const type = stat.type;
        const kind = stat.kind ?? stat.mediaType;
        if (type === "remote-inbound-rtp" && kind === "video") {
          if (typeof stat.fractionLost === "number")
            lossRatio = stat.fractionLost;
          if (typeof stat.roundTripTime === "number") {
            rttMs = Math.max(rttMs ?? 0, stat.roundTripTime * 1_000);
          }
        }
        if (type === "inbound-rtp" && kind === "video") {
          if (typeof stat.packetsReceived === "number") {
            receivedPackets = stat.packetsReceived;
          }
          if (typeof stat.packetsLost === "number")
            lostPackets = stat.packetsLost;
          if (typeof stat.jitter === "number") {
            jitterMs = Math.max(jitterMs ?? 0, stat.jitter * 1_000);
          }
        }
        if (
          type === "candidate-pair" &&
          stat.state === "succeeded" &&
          stat.nominated === true
        ) {
          if (typeof stat.currentRoundTripTime === "number") {
            rttMs = Math.max(rttMs ?? 0, stat.currentRoundTripTime * 1_000);
          }
          if (typeof stat.availableOutgoingBitrate === "number") {
            availableBitrate = stat.availableOutgoingBitrate;
          }
        }
        if (type === "outbound-rtp" && kind === "video") {
          if (typeof stat.bytesSent === "number")
            outboundBytes = stat.bytesSent;
          if (typeof stat.timestamp === "number")
            outboundTimestamp = stat.timestamp;
        }
      });

      if (
        lossRatio === null &&
        receivedPackets !== null &&
        lostPackets !== null
      ) {
        if (this.lastReceivedLoss) {
          const receivedDelta = Math.max(
            0,
            receivedPackets - this.lastReceivedLoss.packetsReceived,
          );
          const lostDelta = Math.max(
            0,
            lostPackets - this.lastReceivedLoss.packetsLost,
          );
          const total = receivedDelta + lostDelta;
          if (total > 0) lossRatio = lostDelta / total;
        }
        this.lastReceivedLoss = {
          packetsLost: lostPackets,
          packetsReceived: receivedPackets,
        };
      }

      if (
        lossRatio === null &&
        rttMs === null &&
        jitterMs === null &&
        availableBitrate === null
      ) {
        return;
      }

      if (
        availableBitrate === null &&
        outboundBytes !== null &&
        outboundTimestamp !== null
      ) {
        if (this.lastOutboundSample) {
          const elapsedSeconds =
            (outboundTimestamp - this.lastOutboundSample.timestamp) / 1_000;
          if (elapsedSeconds > 0) {
            availableBitrate =
              ((outboundBytes - this.lastOutboundSample.bytes) * 8) /
              elapsedSeconds;
          }
        }
        this.lastOutboundSample = {
          bytes: outboundBytes,
          timestamp: outboundTimestamp,
        };
      }

      const poor =
        (lossRatio !== null && lossRatio >= 0.1) ||
        (rttMs !== null && rttMs >= 650) ||
        (jitterMs !== null && jitterMs >= 120) ||
        (availableBitrate !== null && availableBitrate < 180_000);
      const fair =
        (lossRatio !== null && lossRatio >= 0.04) ||
        (rttMs !== null && rttMs >= 300) ||
        (jitterMs !== null && jitterMs >= 55) ||
        (availableBitrate !== null && availableBitrate < 550_000);
      const networkQuality: NetworkQuality =
        poor || fair ? (poor ? "poor" : "fair") : "good";
      this.update({ networkQuality });

      if (poor) {
        this.poorSamples += 1;
        this.fairSamples = 0;
        this.goodSamples = 0;
        if (this.poorSamples >= 3) {
          const severe =
            (lossRatio !== null && lossRatio >= 0.2) ||
            (rttMs !== null && rttMs >= 1_000) ||
            (availableBitrate !== null && availableBitrate < 100_000);
          const nextRank = Math.min(
            qualityRank.paused,
            qualityRank[this.snapshot.videoQuality] + (severe ? 2 : 1),
          );
          const nextQuality = (
            ["high", "medium", "low", "paused"] as VideoQuality[]
          )[nextRank];
          if (nextQuality !== this.snapshot.videoQuality) {
            await this.applyVideoProfile(connection, nextQuality);
          }
          this.poorSamples = 0;
        }
      } else if (networkQuality === "fair") {
        this.fairSamples += 1;
        this.poorSamples = 0;
        this.goodSamples = 0;
        if (this.fairSamples >= 3 && this.snapshot.videoQuality === "high") {
          await this.applyVideoProfile(connection, "medium");
          this.fairSamples = 0;
        }
      } else {
        this.goodSamples += 1;
        this.poorSamples = 0;
        this.fairSamples = 0;
        if (this.goodSamples >= 8 && this.snapshot.videoQuality !== "high") {
          const nextRank = Math.max(
            qualityRank.high,
            qualityRank[this.snapshot.videoQuality] - 1,
          );
          const nextQuality = (
            ["high", "medium", "low", "paused"] as VideoQuality[]
          )[nextRank];
          await this.applyVideoProfile(connection, nextQuality);
          this.goodSamples = 0;
        }
      }
    } catch {
      // Stats are advisory; a browser that omits them should not interrupt a call.
    } finally {
      this.statsInFlight = false;
    }
  }

  private async applyVideoProfile(
    connection: RTCPeerConnection,
    quality = this.snapshot.videoQuality,
  ) {
    const sender = this.videoSender;
    const track = this.videoTrack;
    if (!sender || !track || connection !== this.peerConnection) return;
    const profile = videoProfiles[quality];

    try {
      if (quality === "paused" && track.enabled && sender.track) {
        await sender.replaceTrack(null);
        this.networkPausedVideo = true;
      } else if (
        quality !== "paused" &&
        this.networkPausedVideo &&
        track.enabled
      ) {
        await sender.replaceTrack(track);
        this.networkPausedVideo = false;
      }

      const parameters = sender.getParameters();
      if (!parameters.encodings?.length) parameters.encodings = [{}];
      parameters.encodings[0].maxBitrate = profile.maxBitrate;
      parameters.encodings[0].scaleResolutionDownBy = profile.scale;
      parameters.encodings[0].maxFramerate = profile.maxFramerate;
      parameters.encodings[0].active = track.enabled && quality !== "paused";
      await sender.setParameters(parameters);
      this.update({ videoQuality: quality });
    } catch {
      if (quality === "paused" && track.enabled && sender.track) {
        try {
          await sender.replaceTrack(null);
          this.networkPausedVideo = true;
        } catch {
          return;
        }
      } else if (quality !== "paused") {
        const dimensions =
          quality === "high"
            ? { width: 1280, height: 720 }
            : quality === "medium"
              ? { width: 854, height: 480 }
              : { width: 640, height: 360 };
        try {
          await track.applyConstraints({
            width: { ideal: dimensions.width },
            height: { ideal: dimensions.height },
            frameRate: {
              ideal: profile.maxFramerate,
              max: profile.maxFramerate,
            },
          });
        } catch {
          // Keep the browser's native adaptation when constraints are unsupported.
        }
      }
      this.update({ videoQuality: quality });
    }
  }

  private closePeerConnection() {
    const connection = this.peerConnection;
    this.peerConnection = null;
    this.queuedCandidates = [];
    this.queuedSignals = [];
    this.outgoingSignals = [];
    this.negotiationPending = false;
    if (this.statsTimer !== null) {
      window.clearInterval(this.statsTimer);
      this.statsTimer = null;
    }
    this.videoSender = null;
    this.videoTrack = null;
    this.networkPausedVideo = false;
    if (connection) {
      connection.ontrack = null;
      connection.onicecandidate = null;
      connection.onnegotiationneeded = null;
      connection.onsignalingstatechange = null;
      connection.onconnectionstatechange = null;
      connection.oniceconnectionstatechange = null;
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

  private setPeerParticipantId(peerParticipantId: string | null) {
    if (this.peerParticipantId === peerParticipantId) return;
    if (
      this.peerParticipantId &&
      peerParticipantId &&
      this.peerParticipantId !== peerParticipantId &&
      this.peerConnection
    ) {
      this.clearRecoveryTimers();
      this.closePeerConnection();
    }
    this.peerParticipantId = peerParticipantId;
  }

  private setRemotePeer(peerId: string, peerParticipantId?: string) {
    if (peerParticipantId) {
      this.setPeerParticipantId(peerParticipantId);
    } else {
      if (this.peerId && this.peerId !== peerId && this.peerConnection) {
        this.clearRecoveryTimers();
        this.closePeerConnection();
      }
      this.peerParticipantId = null;
    }
    this.setPeerId(peerId);
  }

  private update(patch: Partial<CallSnapshot>) {
    if (this.destroyed) return;
    this.snapshot = { ...this.snapshot, ...patch };
    this.onChange(this.snapshot);
  }
}
