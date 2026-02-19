import { useRef, useCallback } from "react";

const BACKEND_URL = "http://localhost:8000/predict";
const CAPTURE_INTERVAL_MS = 200; // 5 fps

export function useGestureStream({ onResult, onError } = {}) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const intervalRef = useRef(null);
  const streamRef = useRef(null);

  const captureAndPredict = useCallback(async () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.readyState < 2) return;

    const ctx = canvas.getContext("2d");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0);

    canvas.toBlob(
      async (blob) => {
        if (!blob) return;
        const formData = new FormData();
        // Field name "file" must match FastAPI's: file: UploadFile = File(...)
        formData.append("file", blob, "frame.jpg");

        try {
          const response = await fetch(BACKEND_URL, {
            method: "POST",
            body: formData,
          });
          if (!response.ok) throw new Error(`Server error: ${response.status}`);
          const data = await response.json();
          if (onResult) onResult(data);
        } catch (err) {
          if (onError) onError(err);
        }
      },
      "image/jpeg",
      0.8
    );
  }, [onResult, onError]);

  const start = useCallback(async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: "user" },
        audio: false,
      });
      streamRef.current = mediaStream;
      if (videoRef.current) videoRef.current.srcObject = mediaStream;
    } catch (err) {
      if (onError) onError(new Error("Camera access denied: " + err.message));
      return;
    }
    intervalRef.current = setInterval(captureAndPredict, CAPTURE_INTERVAL_MS);
  }, [captureAndPredict, onError]);

  const stop = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) videoRef.current.srcObject = null;
  }, []);

  return { videoRef, canvasRef, start, stop };
}
