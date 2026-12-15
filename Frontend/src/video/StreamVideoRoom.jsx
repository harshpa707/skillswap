
import { useEffect, useState } from "react";
import axios from "axios";

import {
  StreamVideoClient,
  StreamVideo,
  StreamCall,
  StreamTheme,
  SpeakerLayout,
  CallControls,
  CallingState,
  useCallStateHooks,
} from "@stream-io/video-react-sdk";

import "@stream-io/video-react-sdk/dist/css/styles.css";

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000/api";

function CallUI() {
  const { useCallCallingState } = useCallStateHooks();
  const callingState = useCallCallingState();

  if (callingState === CallingState.JOINING) {
    return <p>Joining SkillSwap session...</p>;
  }

  if (callingState !== CallingState.JOINED) {
    return <p>Connecting to participant...</p>;
  }

  return (
    <div className="skillswap-call">
      <SpeakerLayout participantsBarPosition="bottom" />
      <CallControls />
    </div>
  );
}

export default function StreamVideoRoom({
  sessionId,
  onLeave,
}) {
  const [client, setClient] = useState(null);
  const [call, setCall] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    let videoClient;
    let currentCall;

    const startCall = async () => {
      try {
        if (!sessionId) {
          throw new Error("Session ID is missing");
        }

        // Get authenticated Stream token
        const response = await axios.get(
          `${API_URL}/stream/token`,
          { withCredentials: true }
        );

        if (!response.data.success) {
          throw new Error("Stream authentication failed");
        }

        const {
          apiKey,
          userId,
          userName,
          token,
        } = response.data;

        videoClient = new StreamVideoClient({
          apiKey,
          user: {
            id: userId,
            name: userName,
          },
          token,
        });

        // Same session ID for student and teacher
        const callId = `session-${sessionId}`;

        currentCall = videoClient.call("default", callId);

        // Enable camera and microphone
        await currentCall.camera.enable();
        await currentCall.microphone.enable();

        // Join the session
        await currentCall.join({
          create: true,
        });

        if (!active) {
          await currentCall.leave();
          await videoClient.disconnectUser();
          return;
        }

        setClient(videoClient);
        setCall(currentCall);
        setLoading(false);
      } catch (err) {
        console.error("Stream Video Error:", err);

        if (active) {
          setError(
            err.response?.data?.message ||
            err.message ||
            "Unable to start video call"
          );
          setLoading(false);
        }

        if (currentCall) {
          await currentCall.leave().catch(() => {});
        }

        if (videoClient) {
          await videoClient.disconnectUser().catch(() => {});
        }
      }
    };

    startCall();

    return () => {
      active = false;

      if (currentCall) {
        currentCall.leave().catch(console.error);
      }

      if (videoClient) {
        videoClient.disconnectUser().catch(console.error);
      }
    };
  }, [sessionId]);

  if (loading) {
    return <div>Starting Audio/Video Call...</div>;
  }

  if (error) {
    return (
      <div className="alert alert-danger">
        {error}
      </div>
    );
  }

  if (!client || !call) return null;

  return (
    <StreamVideo client={client}>
      <StreamCall call={call}>
        <StreamTheme>
          <CallUI />
        </StreamTheme>
      </StreamCall>
    </StreamVideo>
  );
}
