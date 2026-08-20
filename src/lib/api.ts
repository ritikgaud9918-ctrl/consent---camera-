import { PhotoRecord } from '../types';
import { uploadToCloudinary, CLOUDINARY_CLOUD_NAME, CLOUDINARY_UPLOAD_PRESET, CLOUDINARY_UPLOAD_URL } from './cloudinary';

export { CLOUDINARY_CLOUD_NAME, CLOUDINARY_UPLOAD_PRESET, CLOUDINARY_UPLOAD_URL };

/**
 * Uploads a captured photo directly to Cloudinary using the unsigned preset.
 */
export async function uploadPhotoPayload(
  blob: Blob,
  _dataUrl: string,
  meta: {
    id: string;
    filename: string;
    timestamp: number;
    width: number;
    height: number;
    facingMode: 'user' | 'environment';
    sizeBytes: number;
  },
  onProgress?: (percent: number) => void
): Promise<PhotoRecord> {
  return await uploadToCloudinary(blob, meta, onProgress);
}

/**
 * Fetches all photos saved in the gallery (server DB or localStorage fallback)
 */
export async function fetchAllPhotos(): Promise<PhotoRecord[]> {
  try {
    const res = await fetch('/api/photos');
    if (res.ok) {
      const data = await res.json();
      if (data.success && Array.isArray(data.photos)) {
        // Sync into localStorage
        try {
          localStorage.setItem('consent_camera_photos', JSON.stringify(data.photos));
        } catch {
          // ignore
        }
        return data.photos.sort((a: PhotoRecord, b: PhotoRecord) => b.timestamp - a.timestamp);
      }
    }
  } catch (err) {
    // API not reachable, fallback to localStorage
    console.info('Using local offline photo database:', err);
  }

  // Fallback to localStorage for static deployments (GitHub Pages)
  try {
    const local = localStorage.getItem('consent_camera_photos');
    if (local) {
      const photos: PhotoRecord[] = JSON.parse(local);
      if (Array.isArray(photos)) {
        return photos.sort((a, b) => b.timestamp - a.timestamp);
      }
    }
  } catch {
    // ignore
  }

  return [];
}

/**
 * Deletes a photo record by ID from the database and localStorage
 */
export async function deletePhotoById(photo: PhotoRecord): Promise<void> {
  // Always remove from local storage
  try {
    const local = localStorage.getItem('consent_camera_photos');
    if (local) {
      const list: PhotoRecord[] = JSON.parse(local);
      const updated = list.filter((p) => p.id !== photo.id);
      localStorage.setItem('consent_camera_photos', JSON.stringify(updated));
    }
  } catch {
    // ignore
  }

  try {
    const res = await fetch(`/api/photos/${photo.id}`, { method: 'DELETE' });
    if (res.ok) {
      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error || 'Failed to delete photo record');
      }
    }
  } catch (err) {
    // If on static hosting, deletion in localStorage is sufficient
    console.info('Server photo deletion note:', err);
  }
}
