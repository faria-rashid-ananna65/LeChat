"use client";

import { useEffect, useRef } from "react";

interface Props {
  roomID: string;
  callType: "AUDIO" | "VIDEO";
  currentUser: { id: string; name: string };
  calleeName?: string;
  isRinging?: boolean;
  onLeave: () => void;
}

export default function ZegoCallModal({
  roomID,
  callType,
  currentUser,
  calleeName = "User",
  isRinging = false,
  onLeave,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const joinedRef = useRef(false);
  const zpRef = useRef<any>(null);
  const onLeaveRef = useRef(onLeave);
  onLeaveRef.current = onLeave;

  useEffect(() => {
    // Do NOT join ZegoCloud room while still ringing
    if (isRinging || joinedRef.current) return;
    joinedRef.current = true;

    let cancelled = false;

    const initZego = async () => {
      const appID = Number(process.env.NEXT_PUBLIC_ZEGO_APP_ID);
      const serverSecret = process.env.NEXT_PUBLIC_ZEGO_SERVER_SECRET || "";

      if (!appID || !serverSecret || !containerRef.current) return;

      const { ZegoUIKitPrebuilt } = await import(
        "@zegocloud/zego-uikit-prebuilt"
      );

      if (cancelled || !containerRef.current) return;

      const kitToken = ZegoUIKitPrebuilt.generateKitTokenForTest(
        appID,
        serverSecret,
        roomID,
        currentUser.id,
        currentUser.name
      );

      const zp = ZegoUIKitPrebuilt.create(kitToken);
      zpRef.current = zp;

      zp.joinRoom({
        container: containerRef.current,
        scenario: {
          mode: ZegoUIKitPrebuilt.GroupCall,
        },
        turnOnCameraWhenJoining: callType === "VIDEO",
        turnOnMicrophoneWhenJoining: true,
        showMyCameraToggleButton: callType === "VIDEO",
        showMyMicrophoneToggleButton: true,
        showAudioVideoSettingsButton: true,
        showScreenSharingButton: false,
        showTextChat: false,
        showUserList: false,
        showPreJoinView: false,
        showLeavingView: false,
        onLeaveRoom: () => {
          onLeaveRef.current();
        },
      });
    };

    initZego();

    return () => {
      cancelled = true;
      if (zpRef.current) {
        zpRef.current.destroy();
        zpRef.current = null;
      }
      joinedRef.current = false;
    };
  }, [isRinging, roomID, callType, currentUser.id, currentUser.name]);

  return (
    <div className="fixed inset-0 z-50 h-dvh w-screen bg-slate-950 flex flex-col overflow-hidden">
      {/* Top Bar */}
      <div className="h-14 shrink-0 flex items-center justify-between px-4 sm:px-6 bg-slate-900 border-b border-slate-800">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
          <span className="text-xs sm:text-sm font-semibold text-white truncate">
            LeChat {callType === "VIDEO" ? "Video" : "Audio"} Call
          </span>
        </div>

        <button
          type="button"
          onClick={onLeave}
          className="shrink-0 rounded-xl bg-red-600 hover:bg-red-500 px-3.5 py-1.5 text-xs font-semibold text-white transition cursor-pointer"
        >
          End Call
        </button>
      </div>

      {/* Body: Either Ringing Screen OR Responsive ZegoCloud Container */}
      {isRinging ? (
        <div className="flex-1 flex flex-col items-center justify-center px-6 text-center bg-linear-to-b from-slate-950 via-slate-900 to-indigo-950">
          <div className="relative mb-6">
            <span className="absolute inset-0 rounded-full bg-indigo-500/30 animate-ping" />
            <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-linear-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-3xl sm:text-4xl font-bold text-white shadow-2xl">
              {calleeName.charAt(0).toUpperCase()}
            </div>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold text-white">
            {calleeName}
          </h2>
          <p className="text-xs sm:text-sm text-indigo-300 mt-1.5 animate-pulse">
            Ringing ({callType === "VIDEO" ? "Video" : "Audio"} Call)...
          </p>

          <button
            type="button"
            onClick={onLeave}
            className="mt-10 rounded-full bg-red-600 hover:bg-red-500 px-7 py-3 text-xs sm:text-sm font-semibold text-white shadow-lg shadow-red-600/30 transition cursor-pointer"
          >
            Cancel Call
          </button>
        </div>
      ) : (
        <div
          ref={containerRef}
          className="w-full h-[calc(100dvh-3.5rem)] overflow-hidden"
        />
      )}
    </div>
  );
}
