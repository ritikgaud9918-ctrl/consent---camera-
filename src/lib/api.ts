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
 * Fetches all photos saved in the backend gallery
 */
export async function fetchAllPhotos(): Promise<PhotoRecord[]> {
  try {
    const res = await fetch('/api/photos');
    const data = await res.json();
    if (data.success && Array.isArray(data.photos)) {
      return data.photos.sort((a: PhotoRecord, b: PhotoRecord) => b.timestamp - a.timestamp);
    }
    return [];
  } catch (err) {
    console.error('Fetch photos error:', err);
    return [];
  }
}

/**
 * Deletes a photo record by ID from the database
 */
export async function deletePhotoById(photo: PhotoRecord): Promise<void> {
  const res = await fetch(`/api/photos/${photo.id}`, { method: 'DELETE' });
  const data = await res.json();
  if (!data.success) {
    throw new Error(data.error || 'Failed to delete photo record');
  }
}
