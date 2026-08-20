import { PhotoRecord } from '../types';

export const CLOUDINARY_CLOUD_NAME =
  (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_CLOUDINARY_CLOUD_NAME) ||
  'q1fpgobf';

export const CLOUDINARY_UPLOAD_PRESET =
  (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET) ||
  'Ritikkadata';

export const CLOUDINARY_UPLOAD_URL = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`;

export interface CloudinaryUploadResponse {
  asset_id: string;
  public_id: string;
  version: number;
  version_id?: string;
  signature?: string;
  width: number;
  height: number;
  format: string;
  resource_type: string;
  created_at: string;
  tags?: string[];
  bytes: number;
  type: string;
  etag?: string;
  placeholder?: boolean;
  url: string;
  secure_url: string;
  original_filename?: string;
  error?: {
    message: string;
  };
}

/**
 * Uploads a captured photo directly to Cloudinary using the unsigned upload API.
 * Uses XMLHttpRequest to provide real-time upload progress tracking.
 */
export async function uploadToCloudinary(
  blob: Blob,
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
  const userAgent = typeof navigator !== 'undefined' ? navigator.userAgent : 'Web Browser';

  // Generate a unique public_id based on timestamp and random ID
  const randomSuffix = Math.random().toString(36).substring(2, 9);
  const uniquePublicId = `consent_photo_${meta.timestamp}_${randomSuffix}`;

  return new Promise((resolve, reject) => {
    const formData = new FormData();
    // Append the image blob as file
    formData.append('file', blob, `${uniquePublicId}.jpg`);
    formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
    formData.append('public_id', uniquePublicId);
    formData.append('tags', 'consent_camera,captured_photo');
    formData.append(
      'context',
      `facingMode=${meta.facingMode}|timestamp=${meta.timestamp}|client=consent_camera`
    );

    const xhr = new XMLHttpRequest();
    xhr.open('POST', CLOUDINARY_UPLOAD_URL, true);

    // Track real upload progress
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        const percent = Math.round((event.loaded / event.total) * 100);
        onProgress(Math.min(percent, 99)); // keep at 99 until response parsed
      }
    };

    xhr.onload = async () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const res: CloudinaryUploadResponse = JSON.parse(xhr.responseText);
          if (res.secure_url || res.url) {
            if (onProgress) onProgress(100);

            const photoRecord: PhotoRecord = {
              id: res.public_id || uniquePublicId,
              filename: `${res.public_id || uniquePublicId}.${res.format || 'jpg'}`,
              url: res.secure_url || res.url,
              timestamp: meta.timestamp,
              createdAt: res.created_at || new Date(meta.timestamp).toISOString(),
              sizeBytes: res.bytes || meta.sizeBytes,
              mimeType: `image/${res.format || 'jpeg'}`,
              width: res.width || meta.width,
              height: res.height || meta.height,
              facingMode: meta.facingMode,
              userAgent,
              storageProvider: 'cloudinary',
              storagePath: res.public_id || uniquePublicId,
              cloudinaryAssetId: res.asset_id,
            };

            // Sync metadata to local database for admin gallery listing & persistence
            try {
              await syncPhotoRecordToBackend(photoRecord);
            } catch (syncErr) {
              console.warn('Backend sync note (photo still stored on Cloudinary):', syncErr);
            }

            resolve(photoRecord);
          } else {
            const errMsg = res.error?.message || 'Upload to Cloudinary failed with unknown error.';
            reject(new Error(errMsg));
          }
        } catch {
          reject(new Error('Failed to parse Cloudinary response.'));
        }
      } else {
        try {
          const errRes = JSON.parse(xhr.responseText);
          const msg =
            errRes.error?.message ||
            `Cloudinary upload error (${xhr.status}): ${xhr.statusText || 'Unknown'}`;
          reject(new Error(msg));
        } catch {
          reject(new Error(`Cloudinary upload failed with status ${xhr.status}`));
        }
      }
    };

    xhr.onerror = () => {
      reject(
        new Error('Network error during upload to Cloudinary. Please check your internet connection.')
      );
    };

    xhr.ontimeout = () => {
      reject(new Error('Cloudinary upload timed out. Please try again.'));
    };

    xhr.send(formData);
  });
}

/**
 * Saves photo record into the server database and localStorage so Admin Gallery can list it
 */
async function syncPhotoRecordToBackend(photo: PhotoRecord): Promise<void> {
  // Always update local storage for static hosting (e.g. GitHub Pages)
  try {
    const local = localStorage.getItem('consent_camera_photos');
    const list: PhotoRecord[] = local ? JSON.parse(local) : [];
    const updated = [photo, ...list.filter((p) => p.id !== photo.id)];
    localStorage.setItem('consent_camera_photos', JSON.stringify(updated));
  } catch (lsErr) {
    console.warn('LocalStorage save warning:', lsErr);
  }

  try {
    await fetch('/api/photos/record', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(photo),
    });
  } catch (err) {
    // Expected on static deployments like GitHub Pages where /api/* is not served
    console.info('Backend record sync skipped or offline:', err);
  }
}
