import React, { useState, useEffect } from 'react';
import {
  RefreshCw,
  UploadCloud,
  Download,
  CheckCircle2,
  AlertCircle,
  FileText,
  Clock,
  HardDrive,
  Camera,
  Images,
  Copy,
  Check,
  Cloud,
} from 'lucide-react';
import { CapturedPhoto, PhotoRecord, UploadProgressState } from '../types';
import { uploadPhotoPayload } from '../lib/api';

interface PhotoPreviewProps {
  photo: CapturedPhoto;
  onRetake: () => void;
  onUploadSuccess: (uploadedPhoto: PhotoRecord) => void;
  onOpenAdmin: () => void;
}

export const PhotoPreview: React.FC<PhotoPreviewProps> = ({
  photo,
  onRetake,
  onUploadSuccess,
  onOpenAdmin,
}) => {
  const [uploadState, setUploadState] = useState<UploadProgressState>({
    state: 'uploading',
    progress: 15,
    message: 'Uploading...',
  });

  const [copiedUrl, setCopiedUrl] = useState(false);
  const hasTriggeredUpload = React.useRef(false);

  // Format file size
  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Human readable capture date
  const captureDate = new Date(photo.timestamp).toLocaleString();

  // Handle Download locally
  const handleDownload = () => {
    const a = document.createElement('a');
    a.href = photo.dataUrl;
    a.download = photo.filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // Handle Upload Execution to Cloudinary
  const performUpload = async () => {
    setUploadState({
      state: 'uploading',
      progress: 20,
      message: 'Uploading...',
    });

    try {
      const uploaded = await uploadPhotoPayload(
        photo.blob,
        photo.dataUrl,
        {
          id: photo.id,
          filename: photo.filename,
          timestamp: photo.timestamp,
          width: photo.width,
          height: photo.height,
          facingMode: photo.facingMode,
          sizeBytes: photo.sizeBytes,
        },
        (progress) => {
          setUploadState((prev) => ({
            ...prev,
            progress: Math.max(progress, 25),
            message: 'Uploading...',
          }));
        }
      );

      setUploadState({
        state: 'success',
        progress: 100,
        message: 'Upload successful',
        uploadedPhoto: uploaded,
      });

      onUploadSuccess(uploaded);
    } catch (err: unknown) {
      console.error('Upload failed:', err);
      setUploadState({
        state: 'error',
        progress: 0,
        message: 'Upload failed',
        errorDetails: err instanceof Error ? err.message : 'An error occurred during upload to Cloudinary.',
      });
    }
  };

  // Auto-trigger immediate upload when component loads
  useEffect(() => {
    if (!hasTriggeredUpload.current) {
      hasTriggeredUpload.current = true;
      performUpload();
    }
  }, []);

  const handleCopyUrl = (url: string) => {
    const fullUrl = url.startsWith('http') ? url : `${window.location.origin}${url}`;
    navigator.clipboard.writeText(fullUrl);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2500);
  };

  return (
    <div id="photo-preview-container" className="w-full max-w-2xl mx-auto px-4 py-4 flex flex-col items-center">
      
      {/* Title Bar */}
      <div className="w-full flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Captured Photo</h2>
          <p className="text-xs text-slate-400">Single photo captured with explicit consent</p>
        </div>

        <button
          id="btn-preview-retake-top"
          onClick={onRetake}
          disabled={uploadState.state === 'uploading'}
          className="flex items-center space-x-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold border border-slate-700 transition cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Retake</span>
        </button>
      </div>

      {/* Image Preview Frame */}
      <div className="relative w-full aspect-[3/4] sm:aspect-[4/3] bg-black rounded-3xl overflow-hidden border-2 border-slate-800 shadow-2xl flex items-center justify-center group mb-4">
        <img
          id="img-captured-preview"
          src={photo.dataUrl}
          alt="Captured preview"
          className="w-full h-full object-contain bg-slate-950"
        />

        {/* Top Info overlay */}
        <div className="absolute top-3 left-3 bg-slate-950/80 backdrop-blur-md px-3 py-1 rounded-full text-xs text-slate-300 border border-slate-800 flex items-center space-x-2">
          <Camera className="w-3.5 h-3.5 text-blue-400" />
          <span>{photo.facingMode === 'user' ? 'Front Camera' : 'Rear Camera'}</span>
          <span className="text-slate-600">•</span>
          <span>{photo.width} × {photo.height}</span>
        </div>

        {/* Download Shortcut */}
        <button
          id="btn-download-preview-shortcut"
          onClick={handleDownload}
          className="absolute top-3 right-3 p-2 rounded-full bg-slate-950/80 hover:bg-slate-900 text-slate-300 hover:text-white border border-slate-800 backdrop-blur-md transition shadow-md cursor-pointer"
          title="Download original JPG to device"
        >
          <Download className="w-4 h-4" />
        </button>
      </div>

      {/* Upload Progress Status Banner */}
      {uploadState.state === 'uploading' && (
        <div className="w-full bg-slate-900 border border-blue-500/40 rounded-2xl p-5 mb-4 shadow-xl space-y-3 animate-in fade-in">
          <div className="flex items-center justify-between text-xs">
            <span className="text-blue-400 font-semibold flex items-center gap-1.5">
              <UploadCloud className="w-4 h-4 animate-bounce" /> {uploadState.message}
            </span>
            <span className="font-mono text-white font-bold">{uploadState.progress}%</span>
          </div>

          <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
            <div
              className="bg-gradient-to-r from-blue-500 to-cyan-400 h-full rounded-full transition-all duration-300"
              style={{ width: `${uploadState.progress}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-400">Uploading to Cloudinary (Preset: Ritikkadata)...</p>
        </div>
      )}

      {/* Success Notification Banner */}
      {uploadState.state === 'success' && (
        <div className="w-full bg-emerald-950/40 border border-emerald-500/50 rounded-2xl p-5 mb-4 shadow-xl space-y-3.5 animate-in fade-in">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2.5 text-emerald-400 font-bold text-sm">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>Upload successful</span>
            </div>
            <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-medium border border-emerald-500/40 flex items-center gap-1">
              <Cloud className="w-3 h-3" /> Cloudinary CDN
            </span>
          </div>

          {uploadState.uploadedPhoto?.url && (
            <div className="flex items-center justify-between bg-slate-900/80 p-2.5 rounded-xl border border-slate-800 text-xs">
              <span className="font-mono text-cyan-300 truncate max-w-[260px] sm:max-w-md">
                {uploadState.uploadedPhoto.url}
              </span>
              <button
                id="btn-copy-photo-url"
                onClick={() => handleCopyUrl(uploadState.uploadedPhoto!.url)}
                className="ml-2 px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-[11px] font-medium flex items-center gap-1 shrink-0 border border-slate-700 transition cursor-pointer"
              >
                {copiedUrl ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedUrl ? 'Copied' : 'Copy Link'}
              </button>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-2 pt-1">
            <button
              id="btn-retake-photo"
              onClick={onRetake}
              className="flex-1 py-2.5 px-4 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white rounded-xl text-xs font-bold transition flex items-center justify-center space-x-2 shadow-lg shadow-blue-600/20 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Retake / Take Another Photo</span>
            </button>
            <button
              id="btn-view-gallery-success"
              onClick={onOpenAdmin}
              className="flex-1 py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold transition border border-slate-700 flex items-center justify-center space-x-2 cursor-pointer"
            >
              <Images className="w-4 h-4" />
              <span>View in Admin Gallery</span>
            </button>
          </div>
        </div>
      )}

      {/* Error Banner */}
      {uploadState.state === 'error' && (
        <div className="w-full bg-red-950/40 border border-red-500/40 rounded-2xl p-4 mb-4 text-xs text-red-200 space-y-3 animate-in fade-in">
          <div className="flex items-center space-x-2 text-red-400 font-bold">
            <AlertCircle className="w-4 h-4" />
            <span>Upload Failed</span>
          </div>
          <p className="text-slate-300">{uploadState.errorDetails || 'An unexpected error occurred during upload.'}</p>
          <div className="flex space-x-2 pt-1">
            <button
              onClick={performUpload}
              className="px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white rounded-lg font-semibold transition cursor-pointer"
            >
              Retry Upload
            </button>
            <button
              onClick={onRetake}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition cursor-pointer"
            >
              Retake Photo
            </button>
          </div>
        </div>
      )}

      {/* Metadata Detail Grid */}
      <div className="w-full bg-slate-900/90 border border-slate-800/90 rounded-2xl p-5 mb-6 shadow-xl space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
          <FileText className="w-4 h-4 text-blue-400" />
          Photo Metadata &amp; Public ID
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-slate-800/50 border border-slate-700/40 space-y-1">
            <span className="text-slate-400 font-medium">Public ID / Filename</span>
            <p className="font-mono text-amber-300 truncate font-semibold">{photo.filename}</p>
          </div>

          <div className="p-3 rounded-xl bg-slate-800/50 border border-slate-700/40 space-y-1">
            <span className="text-slate-400 font-medium">Unique Client ID</span>
            <p className="font-mono text-cyan-300 truncate">{photo.id}</p>
          </div>

          <div className="p-3 rounded-xl bg-slate-800/50 border border-slate-700/40 space-y-1">
            <span className="text-slate-400 font-medium flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-slate-400" /> Capture Date &amp; Time
            </span>
            <p className="text-slate-200 font-medium">{captureDate}</p>
          </div>

          <div className="p-3 rounded-xl bg-slate-800/50 border border-slate-700/40 space-y-1">
            <span className="text-slate-400 font-medium flex items-center gap-1">
              <HardDrive className="w-3.5 h-3.5 text-slate-400" /> Dimensions &amp; Size
            </span>
            <p className="text-slate-200 font-medium">
              {photo.width} × {photo.height}px ({formatBytes(photo.sizeBytes)})
            </p>
          </div>
        </div>
      </div>

    </div>
  );
};
