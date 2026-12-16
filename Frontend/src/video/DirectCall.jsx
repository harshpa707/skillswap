
import { useCallback, useEffect, useRef, useState } from "react";
import "./DirectCall.css";

const ICE_SERVERS = {
  iceServers: [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
  ],
};

export default function DirectCall({
  call,
  currentUser,
  socket,
  onClose,
}) {
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const peerRef = useRef(null);
  const localStreamRef = useRef(null);
  const remoteStreamRef = useRef(null);
  const pendingCandidatesRef = useRef([]);

  const [localStream, setLocalStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);
  const [status, setStatus] = useState(
    call?.direction === "incoming" ? "Incoming call..." : "Calling..."
  );
  const [accepted, setAccepted] = useState(
    call?.direction === "outgoing"
  );
  const [muted, setMuted] = useState(false);
  const [cameraOff, setCameraOff] = useState(false);
  const [seconds, setSeconds] = useState(0);

  const callId = call?.callId;
  const isVideoCall = call?.type === "video";
  const isIncoming = call?.direction === "incoming";

  const getLocalMedia = useCallback(async () => {
    if (localStreamRef.current) {
      return localStreamRef.current;
    }

    const stream = await navigator.mediaDevices.getUserMedia({
      audio: true,
      video: isVideoCall
        ? { width: { ideal: 1280 }, height: { ideal: 720 } }
        : false,
    });

    localStreamRef.current = stream;
    setLocalStream(stream);

    return stream;
  }, [isVideoCall]);

  const createPeerConnection = useCallback(async () => {
    if (peerRef.current) {
      return peerRef.current;
    }

    const stream = await getLocalMedia();
    const peer = new RTCPeerConnection(ICE_SERVERS);

    stream.getTracks().forEach((track) => {
      peer.addTrack(track, stream);
    });

    peer.ontrack = (event) => {
      const incomingStream = event.streams?.[0];

      if (incomingStream) {
        remoteStreamRef.current = incomingStream;
        setRemoteStream(incomingStream);
      }
    };

    peer.onicecandidate = (event) => {
      if (event.candidate) {
        socket.emit("call:rtc-ice-candidate", {
          callId,
          candidate: event.candidate,
        });
      }
    };

    peer.onconnectionstatechange = () => {
      if (peer.connectionState === "connected") {
        setStatus("Connected");
      }

      if (
        peer.connectionState === "failed" ||
        peer.connectionState === "disconnected"
      ) {
        setStatus("Connection interrupted");
      }
    };

    peerRef.current = peer;
    return peer;
  }, [callId, getLocalMedia, socket]);

  const closeCall = useCallback(
    (notifyOther = true) => {
      if (notifyOther && socket && callId) {
        socket.emit("call:end", { callId });
      }

      peerRef.current?.close();
      peerRef.current = null;

      localStreamRef.current?.getTracks().forEach((track) => {
        track.stop();
      });
      localStreamRef.current = null;

      remoteStreamRef.current?.getTracks().forEach((track) => {
        track.stop();
      });
      remoteStreamRef.current = null;

      setLocalStream(null);
      setRemoteStream(null);
      onClose?.();
    },
    [callId, onClose, socket]
  );

  const handleAccept = async () => {
    try {
      setStatus("Connecting...");

      await getLocalMedia();

      socket.emit("call:accept", { callId });

      setAccepted(true);
    } catch (error) {
      console.error("Unable to access camera or microphone:", error);
      setStatus(
        "Camera/Microphone permission denied. Please allow access."
      );
    }
  };

  const handleReject = () => {
    socket.emit("call:reject", {
      callId,
      to: call.from,
    });

    closeCall(false);
  };

  const toggleMicrophone = () => {
    const audioTrack = localStreamRef.current
      ?.getAudioTracks()?.[0];

    if (audioTrack) {
      audioTrack.enabled = !audioTrack.enabled;
      setMuted(!audioTrack.enabled);
    }
  };

  const toggleCamera = () => {
    const videoTrack = localStreamRef.current
      ?.getVideoTracks()?.[0];

    if (videoTrack) {
      videoTrack.enabled = !videoTrack.enabled;
      setCameraOff(!videoTrack.enabled);
    }
  };

  // Attach local and remote streams to video elements.
  useEffect(() => {
    if (localVideoRef.current) {
      localVideoRef.current.srcObject = localStream || null;
    }

    if (remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = remoteStream || null;
    }
  }, [localStream, remoteStream]);

  // Start the call and listen for Socket.IO signaling events.
  useEffect(() => {
    if (!socket || !callId) {
      setStatus("Socket connection is unavailable");
      return;
    }

    let disposed = false;

    const handleAccepted = async (data) => {
      if (data?.callId !== callId || isIncoming) return;

      try {
        setStatus("Participant accepted. Connecting...");

        const peer = await createPeerConnection();
        const offer = await peer.createOffer();

        await peer.setLocalDescription(offer);

        socket.emit("call:rtc-offer", {
          callId,
          offer,
        });
      } catch (error) {
        console.error("Offer error:", error);
        setStatus("Unable to start the call");
      }
    };

    const handleOffer = async (data) => {
      if (data?.callId !== callId || !isIncoming) return;

      try {
        const peer = await createPeerConnection();

        await peer.setRemoteDescription(
          new RTCSessionDescription(data.offer)
        );

        const answer = await peer.createAnswer();
        await peer.setLocalDescription(answer);

        socket.emit("call:rtc-answer", {
          callId,
          answer,
        });

        for (const candidate of pendingCandidatesRef.current) {
          await peer.addIceCandidate(
            new RTCIceCandidate(candidate)
          );
        }

        pendingCandidatesRef.current = [];
        setStatus("Connecting...");
      } catch (error) {
        console.error("Answer error:", error);
        setStatus("Unable to answer the call");
      }
    };

    const handleAnswer = async (data) => {
      if (data?.callId !== callId || isIncoming) return;

      try {
        const peer = peerRef.current;

        if (!peer) return;

        await peer.setRemoteDescription(
          new RTCSessionDescription(data.answer)
        );

        for (const candidate of pendingCandidatesRef.current) {
          await peer.addIceCandidate(
            new RTCIceCandidate(candidate)
          );
        }

        pendingCandidatesRef.current = [];
        setStatus("Connecting...");
      } catch (error) {
        console.error("Remote answer error:", error);
      }
    };

    const handleIceCandidate = async (data) => {
      if (data?.callId !== callId || !data.candidate) return;

      const peer = peerRef.current;

      if (!peer || !peer.remoteDescription) {
        pendingCandidatesRef.current.push(data.candidate);
        return;
      }

      try {
        await peer.addIceCandidate(
          new RTCIceCandidate(data.candidate)
        );
      } catch (error) {
        console.error("ICE candidate error:", error);
      }
    };

    const handleRejected = (data) => {
      if (data?.callId !== callId) return;

      setStatus("Call rejected");
      closeCall(false);
    };

    const handleEnded = (data) => {
      if (data?.callId !== callId) return;

      setStatus("Call ended");
      closeCall(false);
    };

    socket.on("call:accepted", handleAccepted);
    socket.on("call:rtc-offer", handleOffer);
    socket.on("call:rtc-answer", handleAnswer);
    socket.on("call:rtc-ice-candidate", handleIceCandidate);
    socket.on("call:rejected", handleRejected);
    socket.on("call:ended", handleEnded);

    const startOutgoingCall = async () => {
      try {
        setStatus("Calling...");

        await getLocalMedia();

        if (disposed) return;

        // Join the call room before inviting the other participant.
        socket.emit("call:join", { callId });

        socket.emit("call:invite", {
          callId,
          to: call.to,
          type: call.type,
          callerName: currentUser?.name || "SkillSwap User",
        });
      } catch (error) {
        console.error("Unable to start outgoing call:", error);
        setStatus(
          "Camera/Microphone permission denied or unavailable"
        );
      }
    };

    if (!isIncoming) {
      startOutgoingCall();
    }

    return () => {
      disposed = true;

      socket.off("call:accepted", handleAccepted);
      socket.off("call:rtc-offer", handleOffer);
      socket.off("call:rtc-answer", handleAnswer);
      socket.off("call:rtc-ice-candidate", handleIceCandidate);
      socket.off("call:rejected", handleRejected);
      socket.off("call:ended", handleEnded);

      peerRef.current?.close();
      peerRef.current = null;

      localStreamRef.current?.getTracks().forEach((track) => {
        track.stop();
      });
      localStreamRef.current = null;
    };
  }, [
    socket,
    callId,
    call,
    currentUser,
    isIncoming,
    getLocalMedia,
    createPeerConnection,
    closeCall,
  ]);

  // Call duration starts after the remote participant joins.
  useEffect(() => {
    if (status !== "Connected") return;

    const interval = setInterval(() => {
      setSeconds((previous) => previous + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [status]);

  const formatTime = (totalSeconds) => {
    const minutes = Math.floor(totalSeconds / 60);
    const remainingSeconds = totalSeconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      remainingSeconds
    ).padStart(2, "0")}`;
  };

  const participant = isIncoming ? call.from : call.to;

  return (
    <div className="direct-call-overlay">
      <div className="direct-call-modal">
        <div className="direct-call-header">
          <div>
            <h5>{participant?.name || "SkillSwap User"}</h5>
            <p>{isVideoCall ? "Video Call" : "Audio Call"}</p>
          </div>

          <span className="direct-call-duration">
            {formatTime(seconds)}
          </span>
        </div>

        {isIncoming && !accepted ? (
          <div className="direct-call-incoming">
            <div className="direct-call-avatar">
              {(call.from?.name || "U").charAt(0).toUpperCase()}
            </div>

            <h4>{call.from?.name || "SkillSwap User"}</h4>
            <p>Incoming {isVideoCall ? "video" : "audio"} call...</p>

            <div className="direct-call-actions">
              <button
                className="direct-call-accept"
                onClick={handleAccept}
              >
                Accept
              </button>

              <button
                className="direct-call-reject"
                onClick={handleReject}
              >
                Reject
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="direct-call-videos">
              <div className="direct-call-remote">
                <video
                  ref={remoteVideoRef}
                  autoPlay
                  playsInline
                  className="direct-call-video"
                />

                {!remoteStream && (
                  <div className="direct-call-placeholder">
                    <div className="direct-call-avatar">
                      {(participant?.name || "U")
                        .charAt(0)
                        .toUpperCase()}
                    </div>
                    <p>{status}</p>
                  </div>
                )}
              </div>

              {isVideoCall && (
                <div className="direct-call-local">
                  <video
                    ref={localVideoRef}
                    autoPlay
                    muted
                    playsInline
                    className="direct-call-video"
                  />
                  {!localStream && <span>Your camera</span>}
                </div>
              )}
            </div>

            <p className="direct-call-status">{status}</p>

            <div className="direct-call-controls">
              <button
                className={muted ? "is-off" : ""}
                onClick={toggleMicrophone}
                title={muted ? "Turn microphone on" : "Mute microphone"}
              >
                {muted ? "Unmute" : "Mute"}
              </button>

              {isVideoCall && (
                <button
                  className={cameraOff ? "is-off" : ""}
                  onClick={toggleCamera}
                  title={cameraOff ? "Turn camera on" : "Turn camera off"}
                >
                  {cameraOff ? "Camera On" : "Camera Off"}
                </button>
              )}

              <button
                className="direct-call-end"
                onClick={() => closeCall(true)}
              >
                End Call
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
