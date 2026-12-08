"use client";

import { useEffect, useRef } from "react";

interface Props {
  roomID: string;
  callType: "AUDIO" | "VIDEO";
  currentUser: { id: string; name: string };
  onLeave: () => void;
}

export default function ZegoCallModal({
  roomID,
  callType,
  currentUser,
  onLeave,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let zpInstance: any = null;

    const initZego = async () => {
      const appID = Number(process.env.NEXT_PUBLIC_ZEGO_APP_ID);
      const serverSecret = process.env.NEXT_PUBLIC_ZEGO_SERVER_SECRET || "";

      if (!appID || !serverSecret || !containerRef.current) return;

      const { ZegoUIKitPrebuilt } = await import(
        "@zegocloud/zego-uikit-prebuilt"
      );

      const kitToken = ZegoUIKitPrebuilt.generateKitTokenForTest(
        appID,
        serverSecret,
        roomID,
        currentUser.id,
        currentUser.name
      );

      const zp = ZegoUIKitPrebuilt.create(kitToken);
      zpInstance = zp;

      zp.joinRoom({
        container: containerRef.current,
        sharedLinks: [
          {
            name: "Personal link",
            url:
              window.location.protocol +
              "//" +
              window.location.host +
              window.location.pathname +
              "?roomID=" +
              roomID,
          },
        ],
        scenario: {
          mode: ZegoUIKitPrebuilt.GroupCall,
        },
        turnOnCameraWhenJoining: callType === "VIDEO",
        turnOnMicrophoneWhenJoining: true,
        showMyCameraToggleButton: callType === "VIDEO",
        showPreJoinView: false,
        onLeaveRoom: () => {
          onLeave();
        },
      });
    };

    initZego();

    return () => {
      if (zpInstance) {
        zpInstance.destroy();
      }
    };
  }, [roomID, callType, currentUser.id, currentUser.name, onLeave]);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-xl flex flex-col">
      <div className="flex items-center justify-between px-4 py-3 bg-slate-900/90 border-b border-slate-800">
        <span className="text-xs sm:text-sm font-semibold text-white">
          LeChat {callType === "VIDEO" ? "Video" : "Audio"} Call
        </span>
        <button
          type="button"
          onClick={onLeave}
          className="rounded-xl bg-red-600 hover:bg-red-500 px-3.5 py-1.5 text-xs font-semibold text-white transition cursor-pointer"
        >
          End Call
        </button>
      </div>

      <div ref={containerRef} className="flex-1 w-full h-full" />
    </div>
  );
}
