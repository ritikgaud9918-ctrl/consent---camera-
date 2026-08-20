import React, { useState } from 'react';
import {
  X,
  Cloud,
  CheckCircle2,
  Copy,
  Zap,
  Globe,
  Lock,
  Camera,
} from 'lucide-react';
import {
  CLOUDINARY_CLOUD_NAME,
  CLOUDINARY_UPLOAD_PRESET,
  CLOUDINARY_UPLOAD_URL,
} from '../lib/cloudinary';

interface CloudinaryInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CloudinaryInfoModal: React.FC<CloudinaryInfoModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div
      id="cloudinary-info-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden text-slate-200">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/90">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <Cloud className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">Cloudinary Storage Configuration</h2>
              <p className="text-xs text-slate-400">Unsigned Upload Preset Active</p>
            </div>
          </div>
          <button
            id="btn-close-cloudinary-modal"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-sm">
          
          {/* Active Status Box */}
          <div className="p-4 rounded-xl border bg-emerald-950/30 border-emerald-500/40 text-emerald-300">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
                <div>
                  <h4 className="font-semibold text-white">Cloudinary Direct Upload Active</h4>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Captured photos are securely uploaded directly to your Cloudinary cloud with the unsigned preset.
                  </p>
                </div>
              </div>
              <span className="text-xs px-3 py-1 rounded-full font-medium border bg-emerald-500/20 border-emerald-500/40 text-emerald-300 shrink-0">
                Connected &amp; Ready
              </span>
            </div>
          </div>

          {/* Configuration Parameters */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            
            <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">Cloud Name</span>
                <button
                  onClick={() => handleCopy(CLOUDINARY_CLOUD_NAME, 'cloud_name')}
                  className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 cursor-pointer"
                >
                  <Copy className="w-3 h-3" />
                  {copiedKey === 'cloud_name' ? 'Copied' : 'Copy'}
                </button>
              </div>
              <p className="font-mono text-sm text-cyan-300 font-bold">{CLOUDINARY_CLOUD_NAME}</p>
            </div>

            <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">Upload Preset</span>
                <button
                  onClick={() => handleCopy(CLOUDINARY_UPLOAD_PRESET, 'preset')}
                  className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 cursor-pointer"
                >
                  <Copy className="w-3 h-3" />
                  {copiedKey === 'preset' ? 'Copied' : 'Copy'}
                </button>
              </div>
              <p className="font-mono text-sm text-amber-300 font-bold">{CLOUDINARY_UPLOAD_PRESET}</p>
            </div>

          </div>

          {/* Upload Endpoint */}
          <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400 font-medium uppercase tracking-wider flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-blue-400" /> Cloudinary Upload Endpoint
              </span>
              <button
                onClick={() => handleCopy(CLOUDINARY_UPLOAD_URL, 'url')}
                className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 cursor-pointer"
              >
                <Copy className="w-3 h-3" />
                {copiedKey === 'url' ? 'Copied' : 'Copy'}
              </button>
            </div>
            <p className="font-mono text-xs text-slate-200 break-all bg-slate-900 p-2.5 rounded-lg border border-slate-800">
              {CLOUDINARY_UPLOAD_URL}
            </p>
          </div>

          {/* Privacy and Security Policy */}
          <div className="p-4 rounded-xl bg-slate-800/40 border border-slate-700/50 space-y-2">
            <h5 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <Lock className="w-4 h-4 text-emerald-400" />
              Privacy &amp; Security Highlights
            </h5>
            <ul className="text-xs text-slate-400 space-y-1.5 list-disc list-inside">
              <li><strong>Zero Secrets in Client</strong>: Uses the secure unsigned upload preset. No API secret is exposed in the frontend.</li>
              <li><strong>Strict Single Photo</strong>: Only 1 photo is captured per explicit user consent session.</li>
              <li><strong>Unique Public ID</strong>: Each upload receives a unique ID generated from epoch timestamp and cryptographic random string.</li>
              <li><strong>Admin Gallery Sync</strong>: Admin Gallery loads photos with Cloudinary high-speed CDN URLs.</li>
            </ul>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 border-t border-slate-800 bg-slate-950/60 flex items-center justify-between text-xs text-slate-400">
          <span>Cloudinary Integration • Zero Firebase Dependency</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium transition cursor-pointer"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
