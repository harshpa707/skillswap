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
  const [accepting, setAccepting] = useState(false);
  const [micEnabled, setMicEnabled] = useState(true);
  const [cameraEnabled, setCameraEnabled] = useState(
    call?.type === "video"
  );

  const createPeer = () => {
    const peer = new RTCPeerConnection({
      iceServers: [
        { urls: "stun:stun.l.google.com:19302" },
      ],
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

    peer.onconnectionstatechange = () => {
      if (peer.connectionState === "connected") {
        setStatus("connected");
        setError("");
      }

      if (
        peer.connectionState === "failed" ||
        peer.connectionState === "disconnected"
      ) {
        setError("Connection lost. Please check your internet connection.");
      }
    };

    peerRef.current = peer;
    return peer;
  };

  const flushIce = async (peer) => {
    while (pendingIceRef.current.length) {
      const candidate = pendingIceRef.current.shift();

      try {
        await peer.addIceCandidate(candidate);
      } catch (err) {
        console.error("Unable to add pending ICE candidate:", err);
      }
    }
  };

  const startMedia = async () => {
    if (localStreamRef.current && peerRef.current) {
      return peerRef.current;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error(
        "Camera/microphone access is unavailable. Use HTTPS or localhost."
      );
    }

    const stream = await navigator.mediaDevices.getUserMedia({
      video: call.type === "video",
      audio: true,
    });

    localStreamRef.current = stream;

    if (localVideoRef.current) {
      localVideoRef.current.srcObject = stream;
    }

    const peer = createPeer();

    stream.getTracks().forEach((track) => {
      peer.addTrack(track, stream);
    });

    setStatus("connecting");

    return peer;
  };

  const stopLocalMedia = () => {
    localStreamRef.current?.getTracks().forEach((track) => {
      track.stop();
    });

    localStreamRef.current = null;

    peerRef.current?.close();
    peerRef.current = null;
  };

  useEffect(() => {
    if (!socket || !call?.callId) return undefined;

    const handleAccepted = async ({ callId }) => {
      if (
        call.direction !== "outgoing" ||
        callId !== call.callId
      ) {
        return;
      }

      try {
        const peer = await startMedia();

        const offer = await peer.createOffer();

        await peer.setLocalDescription(offer);

        socket.emit("call:rtc-offer", {
          callId: call.callId,
          offer: peer.localDescription,
        });
      } catch (err) {
        console.error("Unable to start outgoing call:", err);
        setError(err.message || "Unable to start call.");
      }
    };

    const handleOffer = async ({ callId, offer }) => {
      if (callId !== call.callId || !offer) return;

      try {
        const peer = peerRef.current || (await startMedia());

        await peer.setRemoteDescription(offer);
        await flushIce(peer);

        const answer = await peer.createAnswer();

        await peer.setLocalDescription(answer);

        socket.emit("call:rtc-answer", {
          callId: call.callId,
          answer: peer.localDescription,
        });

        setStatus("connecting");
      } catch (err) {
        console.error("Unable to handle call offer:", err);
        setError(err.message || "Unable to connect call.");
      }
    };

    const handleAnswer = async ({ callId, answer }) => {
      if (callId !== call.callId || !answer) return;

      try {
        const peer = peerRef.current;

        if (peer?.signalingState === "have-local-offer") {
          await peer.setRemoteDescription(answer);
          await flushIce(peer);
          setStatus("connecting");
        }
      } catch (err) {
        console.error("Unable to handle call answer:", err);
        setError(err.message || "Unable to complete connection.");
      }
    };

    const handleIce = async ({ callId, candidate }) => {
      if (callId !== call.callId || !candidate) return;

      try {
        const peer = peerRef.current;

        if (!peer?.remoteDescription) {
          pendingIceRef.current.push(candidate);
        } else {
          await peer.addIceCandidate(candidate);
        }
      } catch (err) {
        console.error("ICE candidate error:", err);
      }
    };

    const handleRejected = ({ callId }) => {
      if (callId !== call.callId) return;
      setStatus("rejected");
      stopLocalMedia();
    };

    const handleEnded = ({ callId }) => {
      if (callId !== call.callId) return;
      setStatus("ended");
      stopLocalMedia();
    };

    socket.on("call:accepted", handleAccepted);
    socket.on("call:rtc-offer", handleOffer);
    socket.on("call:rtc-answer", handleAnswer);
    socket.on("call:rtc-ice-candidate", handleIce);
    socket.on("call:rejected", handleRejected);
    socket.on("call:ended", handleEnded);

    // Backend call:invite handler already joins the caller
    // to the call room. No call:join event is needed.
    if (call.direction === "outgoing") {
      socket.emit(
        "call:invite",
        {
          callId: call.callId,
          to: call.to,
          type: call.type,
          callerName: currentUser?.name,
        },
        (result) => {
          if (!result?.success) {
            setError(result?.message || "Unable to send call invitation.");
            setStatus("ended");
          }
        }
      );
    }

    return () => {
      socket.off("call:accepted", handleAccepted);
      socket.off("call:rtc-offer", handleOffer);
      socket.off("call:rtc-answer", handleAnswer);
      socket.off("call:rtc-ice-candidate", handleIce);
      socket.off("call:rejected", handleRejected);
      socket.off("call:ended", handleEnded);

      stopLocalMedia();
    };
  }, [call, currentUser, socket]);

  // STUDENT / RECEIVER ACCEPT BUTTON
  const acceptCall = async () => {
    if (accepting) return;

    try {
      setAccepting(true);
      setError("");

      // First prepare microphone, camera and peer connection.
      // This ensures the receiver is ready before caller sends offer.
      await startMedia();

      // Backend validates the receiver and joins the call room.
      // IMPORTANT: Do not call joinCall() here.
      const result = await new Promise((resolve, reject) => {
        socket.emit(
          "call:accept",
          { callId: call.callId },
          (response) => {
            if (response?.success) {
              resolve(response);
            } else {
              reject(
                new Error(
                  response?.message || "Unable to accept call."
                )
              );
            }
          }
        );
      });

      console.log("Call accepted successfully:", result);
      setStatus("connecting");
    } catch (err) {
      console.error("Accept call error:", err);
      setError(err.message || "Unable to accept call.");
      stopLocalMedia();
      setStatus("incoming");
    } finally {
      setAccepting(false);
    }
  };

  const rejectCall = () => {
    socket.emit("call:reject", {
      callId: call.callId,
    });

    stopLocalMedia();
    onClose();
  };

  const endCall = () => {
    socket.emit("call:end", {
      callId: call.callId,
    });

    stopLocalMedia();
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
          <span>
            {call.type === "video" ? "Video call" : "Audio call"}
          </span>

          <strong>{participantName}</strong>
        </div>

        {error && (
          <div className="direct-call-error" role="alert">
            {error}
          </div>
        )}

        {call.type === "video" ? (
          <div className="direct-call-videos">
            <video
              ref={remoteVideoRef}
              className="direct-call-remote"
              autoPlay
              playsInline
            />

            <video
              ref={localVideoRef}
              className="direct-call-local"
              autoPlay
              muted
              playsInline
            />
          </div>
        ) : (
          <div className="direct-call-audio">
            <i className="bi bi-person-circle"></i>

            <span>
              {status === "incoming" ? "Incoming call..." : status}
            </span>

            <audio ref={remoteAudioRef} autoPlay />
          </div>
        )}

        {status === "incoming" ? (
          <div className="direct-call-actions">
            <button
              type="button"
              className="call-reject"
              onClick={rejectCall}
              disabled={accepting}
            >
              <i className="bi bi-telephone-x"></i>
              Decline
            </button>

            <button
              type="button"
              className="call-accept"
              onClick={acceptCall}
              disabled={accepting}
            >
              <i
                className={
                  call.type === "video"
                    ? "bi bi-camera-video"
                    : "bi bi-telephone"
                }
              ></i>

              {accepting ? "Connecting..." : "Accept"}
            </button>
          </div>
        ) : (
          <div className="direct-call-actions">
            <button type="button" onClick={toggleMic}>
              <i
                className={
                  micEnabled ? "bi bi-mic" : "bi bi-mic-mute"
                }
              ></i>
            </button>

            {call.type === "video" && (
              <button type="button" onClick={toggleCamera}>
                <i
                  className={
                    cameraEnabled
                      ? "bi bi-camera-video"
                      : "bi bi-camera-video-off"
                  }
                ></i>
              </button>
            )}

            <button
              type="button"
              className="call-reject"
              onClick={endCall}
            >
              <i className="bi bi-telephone-x"></i>
            </button>
          </div>
        )}

        {(status === "rejected" || status === "ended") && (
          <button
            type="button"
            className="direct-call-close"
            onClick={onClose}
          >
            Close
          </button>
        )}
      </div>
    </div>
  );
}