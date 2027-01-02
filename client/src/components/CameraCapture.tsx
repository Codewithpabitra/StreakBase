import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { SwitchCamera, X } from "lucide-react";

type Props = { onCapture: (file: File) => void; onClose: () => void };

const CameraCapture = ({ onCapture, onClose }: Props) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [facing, setFacing] = useState<"user" | "environment">("environment");
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    let stream: MediaStream | undefined;
    const stop = () => stream?.getTracks().forEach((t) => t.stop());
    setReady(false);

    const start = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: facing, width: { ideal: 1920 } },
        });
        if (cancelled) return stop();
        if (videoRef.current) videoRef.current.srcObject = stream;
      } catch {
        if (!cancelled) {
          setError(
            "Couldn't open the camera. Allow camera access in your browser settings, or upload from your gallery.",
          );
        }
      }
    };
    void start();

    return () => {
      cancelled = true;
      stop(); // turns the camera off
    };
  }, [facing]);

  const capture = () => {
    const video = videoRef.current;
    if (!video?.videoWidth) return;

    const scale = Math.min(1, 1600 / Math.max(video.videoWidth, video.videoHeight));
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth * scale;
    canvas.height = video.videoHeight * scale;
    canvas.getContext("2d")?.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        onCapture(new File([blob], "memory.jpg", { type: "image/jpeg" }));
        onClose();
      },
      "image/jpeg",
      0.85,
    );
  };

  return createPortal(
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-100 flex flex-col bg-black">
      <div className="flex justify-between p-4 text-white">
        <button type="button" onClick={onClose} aria-label="Close camera" className="rounded-full bg-white/15 p-3">
          <X size={20} />
        </button>
        <button
          type="button"
          onClick={() => setFacing(facing === "user" ? "environment" : "user")}
          aria-label="Switch camera"
          className="rounded-full bg-white/15 p-3"
        >
          <SwitchCamera size={20} />
        </button>
      </div>

      <div className="flex min-h-0 flex-1 items-center justify-center">
        {error ? (
          <p className="max-w-xs text-center text-sm text-white">{error}</p>
        ) : (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            onLoadedMetadata={() => setReady(true)}
            className={`max-h-full max-w-full ${facing === "user" ? "-scale-x-100" : ""}`}
          />
        )}
      </div>

      <div className="flex justify-center p-6">
        <button
          type="button"
          onClick={capture}
          disabled={!ready || !!error}
          aria-label="Take photo"
          className="h-18 w-18 rounded-full border-4 border-pink-400 bg-white transition active:scale-90 disabled:opacity-40"
        />
      </div>
    </div>,
    document.body,
  );
};

export default CameraCapture;