export interface PhotoRecord {
  id: string;
  filename: string;
  url: string;
  timestamp: number;
  createdAt: string;
  sizeBytes: number;
  mimeType: string;
  width: number;
  height: number;
  facingMode: 'user' | 'environment';
  userAgent: string;
  storageProvider: 'cloudinary' | 'free_server' | string;
  storagePath?: string;
  cloudinaryAssetId?: string;
}

export type AppView = 'consent' | 'camera' | 'preview' | 'admin';

export interface UploadProgressState {
  state: 'idle' | 'uploading' | 'success' | 'error';
  progress: number; // 0 to 100
  message: string;
  uploadedPhoto?: PhotoRecord;
  errorDetails?: string;
}

export interface CapturedPhoto {
  dataUrl: string;
  blob: Blob;
  id: string;
  filename: string;
  timestamp: number;
  width: number;
  height: number;
  sizeBytes: number;
  facingMode: 'user' | 'environment';
}

export interface CameraState {
  stream: MediaStream | null;
  isStarting: boolean;
  hasPermission: boolean;
  error: string | null;
  errorCode?: string;
  facingMode: 'user' | 'environment';
  availableDevices: MediaDeviceInfo[];
  activeDeviceId: string | null;
  isTorchOn?: boolean;
}

export interface ServerConfigResponse {
  storageType: 'cloudinary' | 'free_server';
  cloudName: string;
  uploadPreset: string;
  uploadEndpoint: string;
  totalPhotosCount: number;
}
