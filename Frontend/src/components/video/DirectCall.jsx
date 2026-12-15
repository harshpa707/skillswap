import { useEffect, useRef, useState } from "react";

export default function DirectCall({ call, currentUser, socket, onClose }) {
  const peerRef = useRef(null);
  const localStreamRef = useRef(null);
  const pendingIceRef = useRef([]);
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const remoteAudioRef = useRef(null);
  const [status, setStatus] = useState(
    call?.direction === "incoming" ? "incoming" : "ringing"
  );
  const [error, setError] = useState("");
  const [micEnabled, setMicEnabled] = useState(true);
  const [cameraEnabled, setCameraEnabled] = useState(call?.type === "video");

  const createPeer = () => {
    const peer = new RTCPeerConnection({
      iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
    });
    peer.ontrack = (event) => {
      const stream = event.streams[0];
      if (call.type === "video" && remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = stream;
      } else if (remoteAudioRef.current) {
        remoteAudioRef.current.srcObject = stream;
      }
    };
    peer.onicecandidate = (event) => {
      if (event.candidate) {
        socket.emit("call:rtc-ice-candidate", {
          callId: call.callId,
          candidate: event.candidate,
        });
      }
    };
    peerRef.current = peer;
    return peer;
  };

  const flushIce = async (peer) => {
    while (pendingIceRef.current.length) {
      await peer.addIceCandidate(pendingIceRef.current.shift());
    }
  };

  const startMedia = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: call.type === "video",
      audio: true,
    });
    localStreamRef.current = stream;
    if (localVideoRef.current) localVideoRef.current.srcObject = stream;
    const peer = createPeer();
    stream.getTracks().forEach((track) => peer.addTrack(track, stream));
    setStatus("connecting");
    return peer;
  };

  const joinCall = () =>
    new Promise((resolve, reject) => {
      socket.emit("call:join", { callId: call.callId }, (result) => {
        if (result?.success) resolve();
        else reject(new Error(result?.message || "Unable to join call"));
      });
    });

  useEffect(() => {
    if (!socket || !call?.callId) return undefined;

    const handleAccepted = async () => {
      if (call.direction !== "outgoing") return;
      try {
        await joinCall();
        const peer = await startMedia();
        const offer = await peer.createOffer();
        await peer.setLocalDescription(offer);
        socket.emit("call:rtc-offer", {
          callId: call.callId,
          offer: peer.localDescription,
        });
      } catch (err) {
        setError(err.message || "Unable to start call.");
      }
    };

    const handleOffer = async ({ offer }) => {
      try {
        if (!peerRef.current) await startMedia();
        const peer = peerRef.current;
        await peer.setRemoteDescription(offer);
        await flushIce(peer);
        const answer = await peer.createAnswer();
        await peer.setLocalDescription(answer);
        socket.emit("call:rtc-answer", {
          callId: call.callId,
          answer: peer.localDescription,
        });
        setStatus("connected");
      } catch (err) {
        setError(err.message || "Unable to connect call.");
      }
    };

    const handleAnswer = async ({ answer }) => {
      const peer = peerRef.current;
      if (peer?.signalingState === "have-local-offer") {
        await peer.setRemoteDescription(answer);
        await flushIce(peer);
        setStatus("connected");
      }
    };

    const handleIce = async ({ candidate }) => {
      if (!candidate) return;
      const peer = peerRef.current;
      if (!peer?.remoteDescription) pendingIceRef.current.push(candidate);
      else await peer.addIceCandidate(candidate);
    };

    const handleRejected = () => setStatus("rejected");
    const handleEnded = () => setStatus("ended");

    socket.on("call:accepted", handleAccepted);
    socket.on("call:rtc-offer", handleOffer);
    socket.on("call:rtc-answer", handleAnswer);
    socket.on("call:rtc-ice-candidate", handleIce);
    socket.on("call:rejected", handleRejected);
    socket.on("call:ended", handleEnded);

    if (call.direction === "outgoing") {
      joinCall().catch((err) => setError(err.message));
      socket.emit("call:invite", {
        callId: call.callId,
        to: call.to,
        type: call.type,
        callerName: currentUser?.name,
      });
    }

    return () => {
      socket.off("call:accepted", handleAccepted);
      socket.off("call:rtc-offer", handleOffer);
      socket.off("call:rtc-answer", handleAnswer);
      socket.off("call:rtc-ice-candidate", handleIce);
      socket.off("call:rejected", handleRejected);
      socket.off("call:ended", handleEnded);
      peerRef.current?.close();
      localStreamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, [call, currentUser, socket]);

  const acceptCall = async () => {
    try {
      await joinCall();
      await startMedia();
      socket.emit("call:accept", { callId: call.callId });
    } catch (err) {
      setError(err.message || "Unable to accept call.");
    }
  };

  const rejectCall = () => {
    socket.emit("call:reject", { callId: call.callId, to: call.from });
    onClose();
  };

  const endCall = () => {
    socket.emit("call:end", { callId: call.callId });
    onClose();
  };

  const toggleMic = () => {
    const track = localStreamRef.current?.getAudioTracks()[0];
    if (!track) return;
    track.enabled = !track.enabled;
    setMicEnabled(track.enabled);
  };

  const toggleCamera = () => {
    const track = localStreamRef.current?.getVideoTracks()[0];
    if (!track) return;
    track.enabled = !track.enabled;
    setCameraEnabled(track.enabled);
  };

  const participantName =
    call.direction === "incoming"
      ? call.from?.name || "SkillSwap Member"
      : call.to?.name || "SkillSwap Member";

  return (
    <div className="direct-call-overlay" role="dialog" aria-modal="true">
      <div className="direct-call-card">
        <div className="direct-call-header">
          <span>{call.type === "video" ? "Video call" : "Audio call"}</span>
          <strong>{participantName}</strong>
        </div>
        {error && <div className="direct-call-error">{error}</div>}
        {call.type === "video" ? (
          <div className="direct-call-videos">
            <video ref={remoteVideoRef} className="direct-call-remote" autoPlay playsInline />
            <video ref={localVideoRef} className="direct-call-local" autoPlay muted playsInline />
          </div>
        ) : (
          <div className="direct-call-audio">
            <i className="bi bi-person-circle"></i>
            <span>{status === "incoming" ? "Incoming call..." : status}</span>
            <audio ref={remoteAudioRef} autoPlay />
          </div>
        )}
        {status === "incoming" ? (
          <div className="direct-call-actions">
            <button type="button" className="call-reject" onClick={rejectCall}>
              <i className="bi bi-telephone-x"></i> Decline
            </button>
            <button type="button" className="call-accept" onClick={acceptCall}>
              <i className={call.type === "video" ? "bi bi-camera-video" : "bi bi-telephone"}></i> Accept
            </button>
          </div>
        ) : (
          <div className="direct-call-actions">
            <button type="button" onClick={toggleMic}>
              <i className={micEnabled ? "bi bi-mic" : "bi bi-mic-mute"}></i>
            </button>
            {call.type === "video" && (
              <button type="button" onClick={toggleCamera}>
                <i className={cameraEnabled ? "bi bi-camera-video" : "bi bi-camera-video-off"}></i>
              </button>
            )}
            <button type="button" className="call-reject" onClick={endCall}>
              <i className="bi bi-telephone-x"></i>
            </button>
          </div>
        )}
        {(status === "rejected" || status === "ended") && (
          <button type="button" className="direct-call-close" onClick={onClose}>Close</button>
        )}
      </div>
    </div>
  );
}
