import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  Camera,
  SwitchCamera,
  Grid,
  Sparkles,
  Timer,
  RefreshCw,
  Maximize2,
  Shield,
  Video,
  VideoOff,
  SunMedium,
  Check,
} from 'lucide-react';
import { CapturedPhoto, CameraState } from '../types';
import { CameraErrorAlert } from './CameraErrorAlert';

interface CameraViewProps {
  onPhotoCaptured: (photo: CapturedPhoto) => void;
  onOpenAdmin: () => void;
}

export const CameraView: React.FC<CameraViewProps> = ({
  onPhotoCaptured,
  onOpenAdmin,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [cameraState, setCameraState] = useState<CameraState>({
    stream: null,
    isStarting: true,
    hasPermission: false,
    error: null,
    facingMode: 'user', // Default to front camera as specified
    availableDevices: [],
    activeDeviceId: null,
  });

  const [isMirrored, setIsMirrored] = useState(true);
  const [showGrid, setShowGrid] = useState(true);
  const [countdownValue, setCountdownValue] = useState<number | null>(3);
  const [isFlashing, setIsFlashing] = useState(false);
  const [hasCaptured, setHasCaptured] = useState(false);
  const countdownTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Stop current active stream tracks
  const stopCurrentStream = useCallback(() => {
    if (countdownTimerRef.current) {
      clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
    if (cameraState.stream) {
      cameraState.stream.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {
          // ignore
        }
      });
    }
  }, [cameraState.stream]);

  // Perform Shutter Capture (ONE photo only)
  const captureFrame = useCallback(() => {
    if (hasCaptured) return;
    setHasCaptured(true);

    const video = videoRef.current;
    if (!video || !cameraState.stream) return;

    // Trigger flash animation
    setIsFlashing(true);
    setTimeout(() => setIsFlashing(false), 250);

    const canvas = canvasRef.current || document.createElement('canvas');
    const width = video.videoWidth || 1280;
    const height = video.videoHeight || 720;

    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Apply mirror transformation if enabled
    if (isMirrored) {
      ctx.translate(width, 0);
      ctx.scale(-1, 1);
    }

    ctx.drawImage(video, 0, 0, width, height);

    // Convert canvas to high-quality JPEG blob & dataURL
    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);

    canvas.toBlob(
      (blob) => {
        if (!blob) return;

        const now = new Date();
        const pad = (n: number) => n.toString().padStart(2, '0');
        const dateStr = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
        const epochMs = now.getTime();
        const randomId = Math.random().toString(36).substring(2, 8);
        const filename = `photo_${dateStr}_${epochMs}_${randomId}.jpg`;
        const id = `photo_${epochMs}_${randomId}`;

        const captured: CapturedPhoto = {
          dataUrl,
          blob,
          id,
          filename,
          timestamp: epochMs,
          width,
          height,
          sizeBytes: blob.size,
          facingMode: cameraState.facingMode,
        };

        // Stop stream immediately after taking the single photo
        stopCurrentStream();
        onPhotoCaptured(captured);
      },
      'image/jpeg',
      0.92
    );
  }, [cameraState.facingMode, cameraState.stream, hasCaptured, isMirrored, onPhotoCaptured, stopCurrentStream]);

  // Start Camera Stream
  const startCamera = useCallback(
    async (facing: 'user' | 'environment', deviceId?: string) => {
      stopCurrentStream();
      setHasCaptured(false);
      setCountdownValue(3);

      setCameraState((prev) => ({
        ...prev,
        isStarting: true,
        error: null,
        errorCode: undefined,
      }));

      // Check if getUserMedia is supported
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraState((prev) => ({
          ...prev,
          isStarting: false,
          hasPermission: false,
          error: 'Your web browser or environment does not support camera capture via MediaDevices.getUserMedia(). Please use a modern browser like Chrome, Safari, or Edge over HTTPS.',
          errorCode: 'UnsupportedBrowser',
        }));
        return;
      }

      try {
        const constraints: MediaStreamConstraints = {
          audio: false,
          video: deviceId
            ? { deviceId: { exact: deviceId } }
            : {
                facingMode: facing,
                width: { ideal: 1920, max: 3840 },
                height: { ideal: 1080, max: 2160 },
              },
        };

        const stream = await navigator.mediaDevices.getUserMedia(constraints);

        // Fetch available devices
        let devices: MediaDeviceInfo[] = [];
        try {
          const allDevices = await navigator.mediaDevices.enumerateDevices();
          devices = allDevices.filter((d) => d.kind === 'videoinput');
        } catch {
          // ignore enumeration error
        }

        const videoTrack = stream.getVideoTracks()[0];
        const activeId = videoTrack?.getSettings()?.deviceId || deviceId || null;

        setCameraState({
          stream,
          isStarting: false,
          hasPermission: true,
          error: null,
          facingMode: facing,
          availableDevices: devices,
          activeDeviceId: activeId,
        });

        // Auto mirror for front camera
        setIsMirrored(facing === 'user');

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch((playErr) => {
            console.warn('Video auto-play warning:', playErr);
          });
        }
      } catch (err: unknown) {
        console.error('getUserMedia error:', err);
        const errorObj = err as { name?: string; message?: string };
        const name = errorObj.name || 'UnknownError';
        let message = 'Unable to access camera.';

        if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
          message = 'Camera permission was denied. Please allow camera access in your browser settings to proceed.';
        } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
          message = 'No camera device found on this system.';
        } else if (name === 'NotReadableError' || name === 'TrackStartError') {
          message = 'Camera is already in use by another application or tab.';
        } else if (name === 'OverconstrainedError') {
          message = 'Camera does not satisfy the resolution constraints. Retrying with basic settings...';
        }

        setCameraState((prev) => ({
          ...prev,
          stream: null,
          isStarting: false,
          hasPermission: false,
          error: message,
          errorCode: name,
        }));
      }
    },
    [stopCurrentStream]
  );

  // Initialize camera on mount
  useEffect(() => {
    startCamera('user');
    return () => {
      stopCurrentStream();
    };
  }, []);

  // Update video element when stream changes
  useEffect(() => {
    if (videoRef.current && cameraState.stream) {
      videoRef.current.srcObject = cameraState.stream;
      videoRef.current.play().catch(() => {});
    }
  }, [cameraState.stream]);

  // Automatic 3-second countdown once stream is ready and live
  useEffect(() => {
    if (!cameraState.hasPermission || !cameraState.stream || cameraState.isStarting || hasCaptured) {
      return;
    }

    let count = 3;
    setCountdownValue(count);

    if (countdownTimerRef.current) {
      clearInterval(countdownTimerRef.current);
    }

    countdownTimerRef.current = setInterval(() => {
      count -= 1;
      if (count <= 0) {
        if (countdownTimerRef.current) {
          clearInterval(countdownTimerRef.current);
          countdownTimerRef.current = null;
        }
        setCountdownValue(0);
        captureFrame();
      } else {
        setCountdownValue(count);
      }
    }, 1000);

    return () => {
      if (countdownTimerRef.current) {
        clearInterval(countdownTimerRef.current);
        countdownTimerRef.current = null;
      }
    };
  }, [cameraState.hasPermission, cameraState.stream, cameraState.isStarting, hasCaptured, captureFrame]);

  // Switch facing mode (Front vs Rear)
  const toggleFacingMode = () => {
    const nextMode = cameraState.facingMode === 'user' ? 'environment' : 'user';
    startCamera(nextMode);
  };

  // Immediate capture button
  const handleCaptureNow = () => {
    if (countdownTimerRef.current) {
      clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
    setCountdownValue(0);
    captureFrame();
  };

  return (
    <div id="camera-view-container" className="w-full max-w-2xl mx-auto px-4 py-4 flex flex-col items-center">
      
      {/* Hidden processing canvas */}
      <canvas ref={canvasRef} className="hidden" />

      {/* If error, display troubleshooting alert */}
      {cameraState.error && (
        <CameraErrorAlert
          error={cameraState.error}
          errorCode={cameraState.errorCode}
          onRetry={() => startCamera(cameraState.facingMode)}
          onOpenAdmin={onOpenAdmin}
        />
      )}

      {/* Live Camera Viewfinder */}
      {!cameraState.error && (
        <div className="w-full flex flex-col items-center">
          
          {/* Top Camera Status Pill */}
          <div className="flex items-center justify-between w-full mb-3 px-2 text-xs">
            <div className="flex items-center space-x-2 bg-slate-900/80 border border-slate-800 px-3 py-1.5 rounded-full text-slate-300 backdrop-blur-sm">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span className="font-medium text-slate-200">
                {cameraState.facingMode === 'user' ? 'Front Camera (Selfie)' : 'Rear Camera'}
              </span>
              <span className="text-slate-500">•</span>
              <span className="text-slate-400">Live Preview</span>
            </div>

            <div className="flex items-center space-x-1.5">
              {/* Grid Toggle */}
              <button
                id="btn-toggle-grid"
                onClick={() => setShowGrid(!showGrid)}
                className={`p-2 rounded-xl border transition ${
                  showGrid
                    ? 'bg-blue-600/20 border-blue-500/40 text-blue-400'
                    : 'bg-slate-900/80 border-slate-800 text-slate-400 hover:text-white'
                }`}
                title="Toggle Rule-of-Thirds Grid"
              >
                <Grid className="w-4 h-4" />
              </button>

              {/* Mirror Toggle */}
              <button
                id="btn-toggle-mirror"
                onClick={() => setIsMirrored(!isMirrored)}
                className={`p-2 rounded-xl border transition cursor-pointer ${
                  isMirrored
                    ? 'bg-cyan-600/20 border-cyan-500/40 text-cyan-400'
                    : 'bg-slate-900/80 border-slate-800 text-slate-400 hover:text-white'
                }`}
                title="Toggle Mirror Mode"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Viewfinder Frame */}
          <div className="relative w-full aspect-[3/4] sm:aspect-[4/3] bg-black rounded-3xl overflow-hidden border-2 border-slate-800 shadow-2xl flex items-center justify-center">
            
            {/* Live Video Feed */}
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`w-full h-full object-cover transition-transform duration-200 ${
                isMirrored ? 'scale-x-[-1]' : ''
              }`}
            />

            {/* Starting Spinner */}
            {cameraState.isStarting && (
              <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex flex-col items-center justify-center space-y-3 z-20">
                <div className="w-10 h-10 border-3 border-blue-500 border-t-transparent rounded-full animate-spin" />
                <p className="text-sm font-medium text-slate-300">Initializing camera...</p>
              </div>
            )}

            {/* Flash Simulation Screen */}
            {isFlashing && (
              <div className="absolute inset-0 bg-white z-40 animate-out fade-out duration-200" />
            )}

            {/* Countdown Overlay Banner & Ring */}
            {!cameraState.isStarting && countdownValue !== null && countdownValue > 0 && (
              <div className="absolute inset-0 bg-black/30 backdrop-blur-[1px] flex flex-col items-center justify-center z-30 pointer-events-none animate-in fade-in">
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-gradient-to-tr from-blue-600 to-cyan-500 text-white flex items-center justify-center text-4xl sm:text-5xl font-black shadow-2xl ring-8 ring-blue-400/30 scale-105 transition">
                  {countdownValue}
                </div>
                <div className="mt-3 px-3 py-1 bg-slate-950/80 backdrop-blur-md rounded-full text-xs font-semibold text-white border border-slate-700 shadow-lg">
                  Capturing photo in {countdownValue}s...
                </div>
              </div>
            )}

            {/* Rule of Thirds Grid Overlay */}
            {showGrid && !cameraState.isStarting && (
              <div className="absolute inset-0 pointer-events-none z-10 grid grid-cols-3 grid-rows-3">
                <div className="border-r border-b border-white/15" />
                <div className="border-r border-b border-white/15" />
                <div className="border-b border-white/15" />
                <div className="border-r border-b border-white/15" />
                <div className="border-r border-b border-white/15" />
                <div className="border-b border-white/15" />
                <div className="border-r border-b border-white/15" />
                <div className="border-r border-b border-white/15" />
                <div />
              </div>
            )}

            {/* Corner Framing Marks */}
            <div className="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2 border-white/40 rounded-tl-lg pointer-events-none" />
            <div className="absolute top-4 right-4 w-6 h-6 border-t-2 border-r-2 border-white/40 rounded-tr-lg pointer-events-none" />
            <div className="absolute bottom-4 left-4 w-6 h-6 border-b-2 border-l-2 border-white/40 rounded-bl-lg pointer-events-none" />
            <div className="absolute bottom-4 right-4 w-6 h-6 border-b-2 border-r-2 border-white/40 rounded-br-lg pointer-events-none" />

            {/* Camera Switch Floating Button (Mobile friendly) */}
            <button
              id="btn-switch-camera-floating"
              onClick={toggleFacingMode}
              disabled={cameraState.isStarting}
              className="absolute bottom-4 right-4 z-20 p-3 rounded-full bg-slate-900/80 hover:bg-slate-900 text-white border border-slate-700 backdrop-blur-md transition active:scale-95 shadow-lg cursor-pointer"
              title="Switch between Front & Rear Camera"
            >
              <SwitchCamera className="w-5 h-5 text-slate-200" />
            </button>

            {/* Mirror Indicator Pill */}
            {isMirrored && (
              <div className="absolute top-4 left-4 z-20 bg-slate-950/60 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] text-slate-300 border border-slate-800">
                Mirrored
              </div>
            )}

          </div>

          {/* Shutter & Countdown Controls */}
          <div className="w-full mt-5 flex flex-col items-center space-y-3">
            
            <div className="flex items-center justify-center space-x-4">
              
              {/* Flip camera secondary button */}
              <button
                id="btn-flip-camera-bar"
                onClick={toggleFacingMode}
                disabled={cameraState.isStarting}
                className="p-3 rounded-2xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition active:scale-95 shadow-md cursor-pointer"
                title="Switch Camera"
              >
                <SwitchCamera className="w-5 h-5" />
              </button>

              {/* Main "Capture Now" button */}
              <button
                id="btn-capture-now"
                onClick={handleCaptureNow}
                disabled={cameraState.isStarting || hasCaptured}
                className="px-6 py-3.5 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white rounded-2xl font-bold text-sm shadow-xl shadow-blue-600/30 flex items-center space-x-2.5 active:scale-95 transition disabled:opacity-50 cursor-pointer"
              >
                <Camera className="w-5 h-5" />
                <span>Snap Now (or wait {countdownValue ?? 0}s)</span>
              </button>

            </div>

            {/* Status explanation text */}
            <div className="text-center">
              <p className="text-xs text-slate-400">
                Taking <strong>1 photo</strong> automatically in {countdownValue ?? 0}s, then immediately uploading.
              </p>
            </div>

          </div>

        </div>
      )}

    </div>
  );
};
