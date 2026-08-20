import React, { useState } from 'react';
import {
  Camera,
  ShieldCheck,
  Eye,
  Hand,
  CheckCircle2,
  Lock,
  ArrowRight,
  Images,
  Info,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

interface ConsentScreenProps {
  onRequestCamera: () => void;
  onOpenAdmin: () => void;
  isStarting: boolean;
}

export const ConsentScreen: React.FC<ConsentScreenProps> = ({
  onRequestCamera,
  onOpenAdmin,
  isStarting,
}) => {
  const [showFaq, setShowFaq] = useState(false);

  return (
    <div id="consent-screen-container" className="w-full max-w-xl mx-auto px-4 py-8 sm:py-12 flex flex-col items-center">
      
      {/* Privacy Icon Badge */}
      <div className="relative mb-6">
        <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-blue-600 to-cyan-500 flex items-center justify-center text-white shadow-2xl shadow-blue-500/30 ring-8 ring-blue-500/10">
          <Camera className="w-10 h-10" />
        </div>
        <div className="absolute -bottom-2 -right-2 bg-emerald-500 text-slate-950 p-1.5 rounded-full ring-4 ring-slate-900 shadow-md">
          <ShieldCheck className="w-5 h-5 text-slate-950" />
        </div>
      </div>

      {/* Main Title & Privacy Notice */}
      <div className="text-center space-y-3 mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-semibold">
          <Lock className="w-3.5 h-3.5" />
          <span>Explicit Consent Required</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
          Consent Camera
        </h2>
        <p className="text-sm text-slate-400 max-w-md mx-auto leading-relaxed">
          Please review how the camera will be used before continuing. We require your explicit permission.
        </p>
      </div>

      {/* 4 Steps Flow Breakdown */}
      <div className="w-full bg-slate-900/90 border border-slate-800/90 rounded-2xl p-5 sm:p-6 mb-8 shadow-xl space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-blue-400" />
          Capture &amp; Upload Flow
        </h3>

        <div className="grid grid-cols-1 gap-3 text-sm">
          <div className="flex items-start space-x-3 p-3 rounded-xl bg-slate-800/50 border border-slate-700/40">
            <div className="w-7 h-7 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold font-mono">
              1
            </div>
            <div>
              <p className="font-semibold text-white text-xs sm:text-sm">Click "Allow Camera &amp; Continue"</p>
              <p className="text-xs text-slate-400 mt-0.5">
                Grant permission via your browser’s camera dialog to activate the live viewfinder.
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-3 p-3 rounded-xl bg-slate-800/50 border border-slate-700/40">
            <div className="w-7 h-7 rounded-lg bg-cyan-500/20 text-cyan-400 flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold font-mono">
              2
            </div>
            <div>
              <p className="font-semibold text-white text-xs sm:text-sm">Live Preview &amp; 3-Second Countdown</p>
              <p className="text-xs text-slate-400 mt-0.5">
                You will see a live camera preview, followed by a visible 3-second countdown.
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-3 p-3 rounded-xl bg-slate-800/50 border border-slate-700/40">
            <div className="w-7 h-7 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold font-mono">
              3
            </div>
            <div>
              <p className="font-semibold text-white text-xs sm:text-sm">Automatic Single Photo Capture</p>
              <p className="text-xs text-slate-400 mt-0.5">
                Exactly <strong>ONE</strong> photo will be taken. Camera stream shuts off immediately. No continuous capture.
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-3 p-3 rounded-xl bg-slate-800/50 border border-slate-700/40">
            <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold font-mono">
              4
            </div>
            <div>
              <p className="font-semibold text-white text-xs sm:text-sm">Immediate Secure Upload &amp; Retake Option</p>
              <p className="text-xs text-slate-400 mt-0.5">
                The photo is immediately uploaded with a unique timestamped filename. You can review or retake anytime.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Primary Action Button */}
      <div className="w-full space-y-3">
        <button
          id="btn-allow-camera-continue"
          onClick={onRequestCamera}
          disabled={isStarting}
          className="w-full py-4 px-6 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white rounded-2xl font-bold text-base shadow-xl shadow-blue-600/30 flex items-center justify-center space-x-3 transition active:scale-[0.99] disabled:opacity-50 cursor-pointer"
        >
          {isStarting ? (
            <div className="flex items-center space-x-2">
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>Starting Camera...</span>
            </div>
          ) : (
            <>
              <Camera className="w-5 h-5" />
              <span>Allow Camera &amp; Continue</span>
              <ArrowRight className="w-5 h-5 ml-1" />
            </>
          )}
        </button>

        <button
          id="btn-skip-to-gallery"
          onClick={onOpenAdmin}
          className="w-full py-3 px-4 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 rounded-xl text-xs font-semibold transition border border-slate-800 flex items-center justify-center space-x-2 cursor-pointer"
        >
          <Images className="w-4 h-4" />
          <span>View Admin Gallery</span>
        </button>
      </div>

      {/* Expandable Privacy Policy Details */}
      <div className="w-full mt-6 border-t border-slate-800/80 pt-4">
        <button
          id="btn-toggle-faq"
          onClick={() => setShowFaq(!showFaq)}
          className="w-full flex items-center justify-between text-xs text-slate-400 hover:text-slate-300 transition py-1 cursor-pointer"
        >
          <span className="flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-blue-400" />
            Learn more about browser camera permissions &amp; security
          </span>
          {showFaq ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {showFaq && (
          <div className="mt-3 p-4 bg-slate-900/60 rounded-xl border border-slate-800 text-xs text-slate-400 space-y-2 leading-relaxed animate-in fade-in">
            <p>
              When you click <strong>"Allow Camera &amp; Continue"</strong>, your web browser (Chrome, Safari, Firefox, Edge, or mobile browsers) will ask for camera permission via standard HTTPS MediaDevices API.
            </p>
            <p>
              Nothing is captured or uploaded before you click allow. Once the photo is taken, the camera track is immediately stopped.
            </p>
          </div>
        )}
      </div>

    </div>
  );
};
