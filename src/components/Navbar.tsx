import React, { useState } from 'react';
import {
  Camera,
  Images,
  ShieldCheck,
  Share2,
  Check,
  Cloud,
} from 'lucide-react';
import { AppView } from '../types';
import { CLOUDINARY_CLOUD_NAME } from '../lib/cloudinary';

interface NavbarProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  photoCount: number;
  onOpenCloudinaryModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  onNavigate,
  photoCount,
  onOpenCloudinaryModal,
}) => {
  const [copied, setCopied] = useState(false);

  const handleShare = () => {
    const url = window.location.href;
    if (navigator.share) {
      navigator.share({
        title: 'Consent Camera',
        text: 'Capture and upload photos to Cloudinary with explicit consent.',
        url,
      }).catch(() => {
        navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      });
    } else {
      navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 text-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        
        {/* Brand */}
        <div
          className="flex items-center space-x-3 cursor-pointer"
          onClick={() => onNavigate('consent')}
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-cyan-500 flex items-center justify-center shadow-lg shadow-blue-500/20 text-white">
            <Camera className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="font-bold text-base tracking-tight text-white">Consent Camera</h1>
              <span className="hidden sm:inline-flex items-center gap-1 text-[10px] uppercase font-semibold tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                <ShieldCheck className="w-3 h-3" /> Privacy First
              </span>
            </div>
            <p className="text-[11px] text-slate-400 leading-none mt-0.5">Explicit consent • Cloudinary upload</p>
          </div>
        </div>

        {/* Navigation & Controls */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          
          {/* View Mode Toggle Buttons */}
          <div className="flex bg-slate-950/70 p-1 rounded-xl border border-slate-800">
            <button
              id="nav-btn-capture"
              onClick={() => onNavigate(currentView === 'preview' ? 'preview' : 'camera')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                currentView === 'camera' || currentView === 'consent' || currentView === 'preview'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Camera className="w-3.5 h-3.5" />
              <span className="hidden xs:inline">Capture</span>
            </button>

            <button
              id="nav-btn-admin-gallery"
              onClick={() => onNavigate('admin')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                currentView === 'admin'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Images className="w-3.5 h-3.5" />
              <span>Admin Gallery</span>
              {photoCount > 0 && (
                <span className="ml-1 px-1.5 py-0.2 bg-slate-800 text-slate-300 rounded-full text-[10px] font-mono border border-slate-700">
                  {photoCount}
                </span>
              )}
            </button>
          </div>

          {/* Cloudinary Status Button */}
          <button
            id="nav-btn-cloudinary-info"
            onClick={onOpenCloudinaryModal}
            className="hidden md:flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border bg-blue-500/10 border-blue-500/30 text-blue-300 hover:bg-blue-500/20 transition cursor-pointer"
            title="Cloudinary Configuration"
          >
            <Cloud className="w-3.5 h-3.5 text-blue-400" />
            <span>Cloudinary Active</span>
          </button>

          {/* Share Link Button */}
          <button
            id="nav-btn-share-link"
            onClick={handleShare}
            className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl border border-slate-700/80 transition cursor-pointer"
            title="Share App Link"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
          </button>

        </div>

      </div>
    </header>
  );
};
