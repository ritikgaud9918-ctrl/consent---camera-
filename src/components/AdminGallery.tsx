import React, { useState, useEffect } from 'react';
import {
  Images,
  Trash2,
  Download,
  ExternalLink,
  Search,
  RefreshCw,
  Camera,
  HardDrive,
  CheckCircle2,
  AlertTriangle,
  X,
  Copy,
  Check,
  Maximize2,
  Clock,
  Layers,
  LayoutGrid,
  List,
  Cloud,
} from 'lucide-react';
import { PhotoRecord } from '../types';
import { fetchAllPhotos, deletePhotoById, CLOUDINARY_CLOUD_NAME } from '../lib/api';

interface AdminGalleryProps {
  onTakePhoto: () => void;
  onOpenCloudinaryModal: () => void;
}

export const AdminGallery: React.FC<AdminGalleryProps> = ({
  onTakePhoto,
  onOpenCloudinaryModal,
}) => {
  const [photos, setPhotos] = useState<PhotoRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [facingFilter, setFacingFilter] = useState<'all' | 'user' | 'environment'>('all');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest' | 'largest'>('newest');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Lightbox & Delete confirmation states
  const [selectedPhoto, setSelectedPhoto] = useState<PhotoRecord | null>(null);
  const [photoToDelete, setPhotoToDelete] = useState<PhotoRecord | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const loadPhotos = async () => {
    setLoading(true);
    try {
      const data = await fetchAllPhotos();
      setPhotos(data);
    } catch (err) {
      console.error('Failed to load photos:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPhotos();
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleCopyLink = (url: string, id: string) => {
    const fullUrl = url.startsWith('http') ? url : `${window.location.origin}${url}`;
    navigator.clipboard.writeText(fullUrl);
    setCopiedId(id);
    showToast('Cloudinary URL copied to clipboard');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDelete = async () => {
    if (!photoToDelete) return;
    setIsDeleting(true);

    try {
      await deletePhotoById(photoToDelete);
      setPhotos((prev) => prev.filter((p) => p.id !== photoToDelete.id));
      if (selectedPhoto?.id === photoToDelete.id) {
        setSelectedPhoto(null);
      }
      showToast(`Photo ${photoToDelete.filename} deleted successfully`);
      setPhotoToDelete(null);
    } catch (err: unknown) {
      console.error('Delete failed:', err);
      alert(err instanceof Error ? err.message : 'Failed to delete photo');
    } finally {
      setIsDeleting(false);
    }
  };

  // Format bytes helper
  const formatBytes = (bytes: number) => {
    if (!bytes || bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  // Calculate stats
  const totalSizeBytes = photos.reduce((acc, p) => acc + (p.sizeBytes || 0), 0);
  const frontCount = photos.filter((p) => p.facingMode === 'user').length;
  const rearCount = photos.filter((p) => p.facingMode === 'environment').length;

  // Filter and sort
  const filteredPhotos = photos
    .filter((p) => {
      const matchSearch =
        p.filename.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (p.url && p.url.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (p.userAgent && p.userAgent.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchFacing = facingFilter === 'all' || p.facingMode === facingFilter;
      return matchSearch && matchFacing;
    })
    .sort((a, b) => {
      if (sortOrder === 'newest') return b.timestamp - a.timestamp;
      if (sortOrder === 'oldest') return a.timestamp - b.timestamp;
      if (sortOrder === 'largest') return (b.sizeBytes || 0) - (a.sizeBytes || 0);
      return 0;
    });

  return (
    <div id="admin-gallery-container" className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      
      {/* Toast notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-600 text-white px-4 py-2.5 rounded-xl shadow-2xl flex items-center space-x-2 text-xs font-semibold animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-500/20 text-blue-400 border border-blue-500/30 flex items-center justify-center">
              <Images className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-bold text-white tracking-tight">Admin Photo Gallery</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Review, download, and copy Cloudinary CDN links for captured photos.
          </p>
        </div>

        <div className="flex items-center space-x-2.5">
          <button
            id="btn-gallery-refresh"
            onClick={loadPhotos}
            disabled={loading}
            className="p-2.5 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-xl border border-slate-800 transition cursor-pointer"
            title="Refresh Photos List"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            id="btn-gallery-take-new"
            onClick={onTakePhoto}
            className="px-4 py-2.5 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white rounded-xl text-xs font-bold transition shadow-lg shadow-blue-600/30 flex items-center space-x-2 cursor-pointer"
          >
            <Camera className="w-4 h-4" />
            <span>Capture Photo</span>
          </button>
        </div>
      </div>

      {/* Summary Statistics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 space-y-1">
          <span className="text-xs text-slate-400 font-medium flex items-center gap-1.5">
            <Images className="w-3.5 h-3.5 text-blue-400" /> Total Uploads
          </span>
          <p className="text-2xl font-bold text-white font-mono">{photos.length}</p>
          <p className="text-[11px] text-slate-500">
            {frontCount} selfie / {rearCount} rear
          </p>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 space-y-1">
          <span className="text-xs text-slate-400 font-medium flex items-center gap-1.5">
            <HardDrive className="w-3.5 h-3.5 text-amber-400" /> Transferred Size
          </span>
          <p className="text-2xl font-bold text-amber-300 font-mono">{formatBytes(totalSizeBytes)}</p>
          <p className="text-[11px] text-slate-500">Cloudinary CDN</p>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 space-y-1">
          <span className="text-xs text-slate-400 font-medium flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-cyan-400" /> Latest Upload
          </span>
          <p className="text-sm font-semibold text-slate-200 truncate">
            {photos.length > 0 ? new Date(photos[0].timestamp).toLocaleDateString() : 'No uploads'}
          </p>
          <p className="text-[11px] text-slate-500 truncate">
            {photos.length > 0 ? new Date(photos[0].timestamp).toLocaleTimeString() : '—'}
          </p>
        </div>

        <div
          onClick={onOpenCloudinaryModal}
          className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 space-y-1 cursor-pointer hover:border-slate-700 transition"
        >
          <span className="text-xs text-slate-400 font-medium flex items-center gap-1.5">
            <Cloud className="w-3.5 h-3.5 text-emerald-400" /> Active Cloud
          </span>
          <p className="text-sm font-bold text-white flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            Cloudinary ({CLOUDINARY_CLOUD_NAME})
          </p>
          <p className="text-[11px] text-blue-400 hover:underline">Click to view config</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-slate-900/80 border border-slate-800 p-3.5 rounded-2xl flex flex-col sm:flex-row gap-3 items-center justify-between">
        
        {/* Search */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            id="input-gallery-search"
            type="text"
            placeholder="Search by filename or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>

        {/* Filters */}
        <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
          
          {/* Camera orientation filter */}
          <select
            id="select-facing-filter"
            value={facingFilter}
            onChange={(e) => setFacingFilter(e.target.value as any)}
            className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-blue-500"
          >
            <option value="all">All Cameras</option>
            <option value="user">Front Camera (Selfie)</option>
            <option value="environment">Rear Camera</option>
          </select>

          {/* Sort order */}
          <select
            id="select-sort-order"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as any)}
            className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-blue-500"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="largest">Largest Size</option>
          </select>

          {/* Grid / List Mode */}
          <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              id="btn-view-grid"
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg text-xs transition cursor-pointer ${
                viewMode === 'grid' ? 'bg-slate-800 text-white' : 'text-slate-500 hover:text-slate-300'
              }`}
              title="Grid View"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button
              id="btn-view-list"
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-lg text-xs transition cursor-pointer ${
                viewMode === 'list' ? 'bg-slate-800 text-white' : 'text-slate-500 hover:text-slate-300'
              }`}
              title="List View"
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>

        </div>

      </div>

      {/* Loading state */}
      {loading && (
        <div className="py-16 text-center space-y-3">
          <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-400">Loading Cloudinary gallery records...</p>
        </div>
      )}

      {/* Empty State */}
      {!loading && filteredPhotos.length === 0 && (
        <div className="py-16 px-4 text-center bg-slate-900/40 border border-slate-800 rounded-3xl space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-slate-800 text-slate-500 flex items-center justify-center mx-auto">
            <Images className="w-7 h-7" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">No photos uploaded yet</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
              Grant camera consent and take your first photo to upload directly to Cloudinary.
            </p>
          </div>
          <button
            id="btn-empty-take-photo"
            onClick={onTakePhoto}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition shadow-lg shadow-blue-600/20 inline-flex items-center space-x-2 cursor-pointer"
          >
            <Camera className="w-4 h-4" />
            <span>Open Camera &amp; Take Photo</span>
          </button>
        </div>
      )}

      {/* GRID VIEW */}
      {!loading && viewMode === 'grid' && filteredPhotos.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredPhotos.map((photo) => {
            const formattedDate = new Date(photo.timestamp).toLocaleString();
            return (
              <div
                key={photo.id}
                id={`card-photo-${photo.id}`}
                className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-lg group hover:border-slate-700 transition flex flex-col"
              >
                {/* Thumbnail Image */}
                <div
                  className="relative aspect-[4/3] bg-black cursor-pointer overflow-hidden"
                  onClick={() => setSelectedPhoto(photo)}
                >
                  <img
                    src={photo.url}
                    alt={photo.filename}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    loading="lazy"
                  />
                  
                  {/* Floating Facing badge */}
                  <div className="absolute top-2.5 left-2.5 bg-slate-950/80 backdrop-blur-md px-2 py-0.5 rounded-md text-[10px] font-medium text-slate-300 border border-slate-800">
                    {photo.facingMode === 'user' ? 'Front' : 'Rear'}
                  </div>

                  {/* Provider tag */}
                  <div className="absolute top-2.5 right-2.5 bg-slate-950/80 backdrop-blur-md px-2 py-0.5 rounded-md text-[10px] font-medium text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                    <Cloud className="w-2.5 h-2.5" /> Cloudinary
                  </div>

                  {/* Hover view overlay */}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center space-x-2">
                    <span className="p-2 rounded-full bg-slate-900/90 text-white text-xs font-semibold flex items-center gap-1">
                      <Maximize2 className="w-3.5 h-3.5" /> View Photo
                    </span>
                  </div>
                </div>

                {/* Card Details */}
                <div className="p-3.5 space-y-2.5 flex-1 flex flex-col justify-between text-xs">
                  <div>
                    <p className="font-mono font-semibold text-slate-200 truncate" title={photo.filename}>
                      {photo.filename}
                    </p>
                    <div className="flex items-center justify-between text-slate-400 text-[11px] mt-1">
                      <span>{formattedDate}</span>
                      <span>{formatBytes(photo.sizeBytes)}</span>
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div className="flex items-center justify-between border-t border-slate-800 pt-2.5 text-slate-400">
                    <button
                      id={`btn-copy-url-${photo.id}`}
                      onClick={() => handleCopyLink(photo.url, photo.id)}
                      className="p-1.5 hover:text-white rounded-lg hover:bg-slate-800 transition cursor-pointer"
                      title="Copy Cloudinary URL"
                    >
                      {copiedId === photo.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>

                    <a
                      href={photo.url}
                      download={photo.filename}
                      target="_blank"
                      rel="noreferrer"
                      className="p-1.5 hover:text-white rounded-lg hover:bg-slate-800 transition"
                      title="Open in Full Resolution"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>

                    <button
                      id={`btn-delete-photo-${photo.id}`}
                      onClick={() => setPhotoToDelete(photo)}
                      className="p-1.5 hover:text-red-400 rounded-lg hover:bg-red-950/40 transition text-slate-500 cursor-pointer"
                      title="Delete Record"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* LIST VIEW */}
      {!loading && viewMode === 'list' && filteredPhotos.length > 0 && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950/80 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                <tr>
                  <th className="px-4 py-3">Photo</th>
                  <th className="px-4 py-3">Public ID &amp; Filename</th>
                  <th className="px-4 py-3">Timestamp</th>
                  <th className="px-4 py-3">Dimensions &amp; Size</th>
                  <th className="px-4 py-3">Cloudinary URL</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {filteredPhotos.map((photo) => (
                  <tr key={photo.id} className="hover:bg-slate-800/40 transition">
                    <td className="px-4 py-2.5">
                      <img
                        src={photo.url}
                        alt={photo.filename}
                        onClick={() => setSelectedPhoto(photo)}
                        className="w-12 h-9 object-cover rounded-lg bg-black cursor-pointer border border-slate-700 hover:scale-105 transition"
                      />
                    </td>
                    <td className="px-4 py-2.5">
                      <p className="font-mono font-semibold text-white truncate max-w-[200px]">{photo.filename}</p>
                      <p className="text-[10px] text-slate-500 font-mono truncate max-w-[200px]">{photo.id}</p>
                    </td>
                    <td className="px-4 py-2.5 text-slate-400">
                      {new Date(photo.timestamp).toLocaleString()}
                    </td>
                    <td className="px-4 py-2.5">
                      <span>{photo.width} × {photo.height}</span>
                      <span className="text-slate-500 ml-1.5">({formatBytes(photo.sizeBytes)})</span>
                    </td>
                    <td className="px-4 py-2.5">
                      <a
                        href={photo.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-cyan-400 hover:underline truncate max-w-[220px] block font-mono text-[11px]"
                      >
                        {photo.url}
                      </a>
                    </td>
                    <td className="px-4 py-2.5 text-right space-x-1.5">
                      <button
                        onClick={() => handleCopyLink(photo.url, photo.id)}
                        className="p-1.5 hover:text-white rounded-lg hover:bg-slate-800 transition inline-flex cursor-pointer"
                        title="Copy Link"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <a
                        href={photo.url}
                        download={photo.filename}
                        target="_blank"
                        rel="noreferrer"
                        className="p-1.5 hover:text-white rounded-lg hover:bg-slate-800 transition inline-flex"
                        title="Open Cloudinary URL"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                      <button
                        onClick={() => setPhotoToDelete(photo)}
                        className="p-1.5 text-slate-500 hover:text-red-400 rounded-lg hover:bg-red-950/40 transition inline-flex cursor-pointer"
                        title="Delete Record"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* FULLSCREEN LIGHTBOX MODAL */}
      {selectedPhoto && (
        <div id="lightbox-modal" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-in fade-in">
          <div className="relative max-w-4xl w-full bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950">
              <div className="truncate pr-4">
                <h3 className="font-mono font-bold text-white text-sm truncate">{selectedPhoto.filename}</h3>
                <p className="text-xs text-slate-400">{new Date(selectedPhoto.timestamp).toLocaleString()}</p>
              </div>
              <button
                id="btn-close-lightbox"
                onClick={() => setSelectedPhoto(null)}
                className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Photo preview */}
            <div className="flex-1 bg-black flex items-center justify-center p-4 overflow-hidden min-h-[300px]">
              <img
                src={selectedPhoto.url}
                alt={selectedPhoto.filename}
                className="max-h-[60vh] max-w-full object-contain rounded-xl"
              />
            </div>

            {/* Footer Metadata & Actions */}
            <div className="px-6 py-4 bg-slate-950 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
              <div className="flex items-center space-x-3 text-slate-400">
                <span>{selectedPhoto.width} × {selectedPhoto.height} px</span>
                <span>•</span>
                <span>{formatBytes(selectedPhoto.sizeBytes)}</span>
                <span>•</span>
                <span className="capitalize">{selectedPhoto.facingMode} camera</span>
              </div>

              <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
                <button
                  onClick={() => handleCopyLink(selectedPhoto.url, selectedPhoto.id)}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl transition flex items-center gap-1.5 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Cloudinary URL</span>
                </button>
                <a
                  href={selectedPhoto.url}
                  download={selectedPhoto.filename}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl transition flex items-center gap-1.5 font-semibold"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Open Full Image</span>
                </a>
                <button
                  onClick={() => {
                    setPhotoToDelete(selectedPhoto);
                  }}
                  className="px-3 py-1.5 bg-red-950/60 hover:bg-red-900/80 text-red-300 border border-red-800/40 rounded-xl transition flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {photoToDelete && (
        <div id="delete-confirmation-modal" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl text-slate-200">
            <div className="flex items-center space-x-3 text-red-400">
              <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-white text-base">Delete Photo Record?</h3>
                <p className="text-xs text-slate-400">This will remove the photo from the gallery.</p>
              </div>
            </div>

            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-xs space-y-1">
              <p className="text-slate-400">Target Filename / ID:</p>
              <p className="font-mono text-amber-300 truncate font-semibold">{photoToDelete.filename}</p>
              <p className="text-slate-500 font-mono text-[10px] truncate">ID: {photoToDelete.id}</p>
            </div>

            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                id="btn-cancel-delete"
                onClick={() => setPhotoToDelete(null)}
                disabled={isDeleting}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                id="btn-confirm-delete"
                onClick={handleDelete}
                disabled={isDeleting}
                className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-lg shadow-red-600/30 disabled:opacity-50 cursor-pointer"
              >
                {isDeleting ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Trash2 className="w-4 h-4" />
                )}
                <span>{isDeleting ? 'Deleting...' : 'Confirm Delete'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
