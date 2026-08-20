import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { ConsentScreen } from './components/ConsentScreen';
import { CameraView } from './components/CameraView';
import { PhotoPreview } from './components/PhotoPreview';
import { AdminGallery } from './components/AdminGallery';
import { CloudinaryInfoModal } from './components/CloudinaryInfoModal';
import { AppView, CapturedPhoto, PhotoRecord } from './types';
import { fetchAllPhotos } from './lib/api';

export default function App() {
  const [currentView, setCurrentView] = useState<AppView>('consent');
  const [capturedPhoto, setCapturedPhoto] = useState<CapturedPhoto | null>(null);
  const [photoCount, setPhotoCount] = useState<number>(0);
  const [isCloudinaryModalOpen, setIsCloudinaryModalOpen] = useState<boolean>(false);
  const [isStartingCamera, setIsStartingCamera] = useState<boolean>(false);

  // Sync photo count
  const refreshPhotoCount = async () => {
    try {
      const photos = await fetchAllPhotos();
      setPhotoCount(photos.length);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    refreshPhotoCount();
  }, []);

  // Action: Grant consent & start camera
  const handleGrantConsent = () => {
    setIsStartingCamera(true);
    setTimeout(() => {
      setIsStartingCamera(false);
      setCurrentView('camera');
    }, 150);
  };

  // Action: Photo taken in CameraView
  const handlePhotoCaptured = (photo: CapturedPhoto) => {
    setCapturedPhoto(photo);
    setCurrentView('preview');
  };

  // Action: Retake from preview
  const handleRetake = () => {
    setCapturedPhoto(null);
    setCurrentView('camera');
  };

  // Action: Upload success from preview
  const handleUploadSuccess = (_uploaded: PhotoRecord) => {
    refreshPhotoCount();
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      
      {/* Top Navigation Bar */}
      <Navbar
        currentView={currentView}
        onNavigate={(view) => {
          if (view === 'camera' && !capturedPhoto) {
            setCurrentView('consent');
          } else {
            setCurrentView(view);
          }
        }}
        photoCount={photoCount}
        onOpenCloudinaryModal={() => setIsCloudinaryModalOpen(true)}
      />

      {/* Main App Body */}
      <main className="flex-1 flex flex-col justify-center">
        {currentView === 'consent' && (
          <ConsentScreen
            onRequestCamera={handleGrantConsent}
            onOpenAdmin={() => setCurrentView('admin')}
            isStarting={isStartingCamera}
          />
        )}

        {currentView === 'camera' && (
          <CameraView
            onPhotoCaptured={handlePhotoCaptured}
            onOpenAdmin={() => setCurrentView('admin')}
          />
        )}

        {currentView === 'preview' && capturedPhoto && (
          <PhotoPreview
            photo={capturedPhoto}
            onRetake={handleRetake}
            onUploadSuccess={handleUploadSuccess}
            onOpenAdmin={() => setCurrentView('admin')}
          />
        )}

        {currentView === 'admin' && (
          <AdminGallery
            onTakePhoto={() => setCurrentView('camera')}
            onOpenCloudinaryModal={() => setIsCloudinaryModalOpen(true)}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950/60 py-4 px-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>
            <strong className="text-slate-400">Consent Camera</strong> — Explicit consent verification &amp; Cloudinary upload.
          </p>
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setIsCloudinaryModalOpen(true)}
              className="text-slate-400 hover:text-blue-300 transition underline underline-offset-2 cursor-pointer"
            >
              Cloudinary Configuration
            </button>
            <span>•</span>
            <button
              onClick={() => setCurrentView('admin')}
              className="text-slate-400 hover:text-blue-300 transition underline underline-offset-2 cursor-pointer"
            >
              Admin Gallery ({photoCount})
            </button>
          </div>
        </div>
      </footer>

      {/* Cloudinary Info Modal */}
      <CloudinaryInfoModal
        isOpen={isCloudinaryModalOpen}
        onClose={() => setIsCloudinaryModalOpen(false)}
      />

    </div>
  );
}
