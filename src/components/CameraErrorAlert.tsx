import React from 'react';
import { AlertTriangle, RefreshCw, Settings, ShieldAlert, VideoOff, Info } from 'lucide-react';

interface CameraErrorAlertProps {
  error: string;
  errorCode?: string;
  onRetry: () => void;
  onOpenAdmin?: () => void;
}

export const CameraErrorAlert: React.FC<CameraErrorAlertProps> = ({
  error,
  errorCode,
  onRetry,
  onOpenAdmin,
}) => {
  const isPermissionDenied =
    errorCode === 'NotAllowedError' ||
    errorCode === 'PermissionDeniedError' ||
    error.toLowerCase().includes('permission') ||
    error.toLowerCase().includes('denied');

  const isNotFound =
    errorCode === 'NotFoundError' ||
    errorCode === 'DevicesNotFoundError' ||
    error.toLowerCase().includes('not found') ||
    error.toLowerCase().includes('no camera');

  return (
    <div id="camera-error-container" className="w-full max-w-lg mx-auto p-6 bg-slate-900/95 border border-red-500/30 rounded-2xl shadow-2xl text-slate-100 backdrop-blur-md">
      <div className="flex items-center space-x-3 mb-4">
        <div className="w-12 h-12 rounded-xl bg-red-500/20 border border-red-500/40 flex items-center justify-center text-red-400">
          {isPermissionDenied ? <ShieldAlert className="w-6 h-6" /> : <VideoOff className="w-6 h-6" />}
        </div>
        <div>
          <h3 className="text-lg font-semibold text-white">
            {isPermissionDenied ? 'Camera Access Denied' : 'Camera Unavailable'}
          </h3>
          <p className="text-xs text-red-300 font-mono">
            {errorCode || 'Error'}: {error}
          </p>
        </div>
      </div>

      <div className="bg-slate-800/80 rounded-xl p-4 mb-5 border border-slate-700/60 text-sm space-y-3">
        <div className="flex items-start space-x-2.5 text-slate-300">
          <Info className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
          <p className="leading-relaxed">
            Consent Camera strictly respects your privacy. The camera is only accessed when you explicitly grant browser permission, and no photo is ever taken without you pressing the shutter.
          </p>
        </div>

        {isPermissionDenied && (
          <div className="border-t border-slate-700/70 pt-3 space-y-2 text-xs text-slate-300">
            <p className="font-semibold text-slate-200 flex items-center gap-1.5">
              <Settings className="w-3.5 h-3.5 text-blue-400" /> How to enable camera permission:
            </p>
            <ul className="list-disc list-inside space-y-1 text-slate-400 pl-1">
              <li><strong className="text-slate-300">Google Chrome / Edge:</strong> Click the padlock or settings icon in the URL bar &gt; set <em>Camera</em> to <strong>Allow</strong> &gt; refresh page.</li>
              <li><strong className="text-slate-300">iOS Safari:</strong> Tap the <em>"aA"</em> icon in the search bar &gt; <em>Website Settings</em> &gt; <em>Camera</em> &gt; choose <strong>Allow</strong>.</li>
              <li><strong className="text-slate-300">Android:</strong> Tap the 3 dots &gt; <em>Settings</em> &gt; <em>Site Settings</em> &gt; <em>Camera</em> &gt; enable access.</li>
              <li><strong className="text-slate-300">Mac/Windows:</strong> Ensure browser has camera permission in System Settings / Privacy &amp; Security.</li>
            </ul>
          </div>
        )}

        {isNotFound && (
          <div className="border-t border-slate-700/70 pt-3 text-xs text-slate-300">
            <p>No video input device was detected on your system. Please plug in or enable a webcam, or try accessing the link from your smartphone.</p>
          </div>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <button
          id="btn-retry-camera"
          onClick={onRetry}
          className="flex-1 py-3 px-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-medium flex items-center justify-center space-x-2 transition shadow-lg shadow-blue-900/30 active:scale-[0.98]"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Request Camera Again</span>
        </button>

        {onOpenAdmin && (
          <button
            id="btn-view-admin-gallery"
            onClick={onOpenAdmin}
            className="py-3 px-4 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-medium transition border border-slate-700 text-sm"
          >
            Open Admin Gallery
          </button>
        )}
      </div>
    </div>
  );
};
