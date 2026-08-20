import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";

interface PhotoRecord {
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

const app = express();
const PORT = 3000;

// Set up directories
const UPLOADS_DIR = path.join(process.cwd(), "uploads");
const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "photos.json");

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(DB_FILE)) {
  fs.writeFileSync(DB_FILE, JSON.stringify([], null, 2), "utf-8");
}

function readPhotosDb(): PhotoRecord[] {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, "utf-8");
      return JSON.parse(data) || [];
    }
  } catch (err) {
    console.error("Error reading database:", err);
  }
  return [];
}

function writePhotosDb(photos: PhotoRecord[]): boolean {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(photos, null, 2), "utf-8");
    return true;
  } catch (err) {
    console.error("Error writing database:", err);
    return false;
  }
}

// Body parsing with large limits for high resolution photos
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// Serve uploaded files statically
app.use("/uploads", express.static(UPLOADS_DIR));

// ----------------- API ROUTES ----------------- //

// Health Check
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    timestamp: Date.now(),
    uptime: process.uptime(),
  });
});

// Cloudinary & Storage Configuration
app.get("/api/config", (_req, res) => {
  const photos = readPhotosDb();

  res.json({
    storageType: "cloudinary",
    cloudName: process.env.VITE_CLOUDINARY_CLOUD_NAME || "q1fpgobf",
    uploadPreset: process.env.VITE_CLOUDINARY_UPLOAD_PRESET || "Ritikkadata",
    uploadEndpoint: "https://api.cloudinary.com/v1_1/q1fpgobf/image/upload",
    totalPhotosCount: photos.length,
  });
});

// Save or sync a Cloudinary photo metadata record to local DB
app.post("/api/photos/record", (req, res) => {
  try {
    const photoRecord: PhotoRecord = req.body;
    if (!photoRecord || !photoRecord.id || !photoRecord.url) {
      return res.status(400).json({ success: false, error: "Invalid photo record payload" });
    }

    const photos = readPhotosDb();
    // Filter out if duplicate ID exists, then prepend
    const updatedPhotos = [photoRecord, ...photos.filter((p) => p.id !== photoRecord.id)];
    writePhotosDb(updatedPhotos);

    return res.status(201).json({
      success: true,
      message: "Photo record saved successfully",
      photo: photoRecord,
    });
  } catch (error) {
    console.error("Record save error:", error);
    return res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : "Failed to save photo record",
    });
  }
});

// Get all uploaded photos (sorted newest first)
app.get("/api/photos", (_req, res) => {
  const photos = readPhotosDb();
  const sorted = [...photos].sort((a, b) => b.timestamp - a.timestamp);
  res.json({
    success: true,
    count: sorted.length,
    photos: sorted,
  });
});

// Get photo by ID
app.get("/api/photos/:id", (req, res) => {
  const photos = readPhotosDb();
  const photo = photos.find((p) => p.id === req.params.id);
  if (!photo) {
    return res.status(404).json({ success: false, error: "Photo not found" });
  }
  res.json({ success: true, photo });
});

// Upload a photo
app.post("/api/upload", (req, res) => {
  try {
    const {
      dataUrl,
      id: customId,
      filename: customFilename,
      timestamp: customTimestamp,
      width,
      height,
      facingMode,
      userAgent,
      storageProvider,
    } = req.body;

    if (!dataUrl || typeof dataUrl !== "string") {
      return res.status(400).json({
        success: false,
        error: "Missing or invalid image dataUrl",
      });
    }

    // Parse base64 header and data
    const matches = dataUrl.match(/^data:([A-Za-z-+/]+);base64,(.+)$/);
    if (!matches || matches.length !== 3) {
      return res.status(400).json({
        success: false,
        error: "Invalid base64 data URL format",
      });
    }

    const mimeType = matches[1];
    const base64Data = matches[2];
    const imageBuffer = Buffer.from(base64Data, "base64");
    const sizeBytes = imageBuffer.length;

    // Generate unique ID and filename
    const now = customTimestamp || Date.now();
    const randomSuffix = Math.random().toString(36).substring(2, 9);
    const photoId = customId || `photo_${now}_${randomSuffix}`;
    const extension = mimeType === "image/png" ? "png" : "jpg";
    const filename = customFilename || `photo_${now}_${randomSuffix}.${extension}`;

    const filePath = path.join(UPLOADS_DIR, filename);
    fs.writeFileSync(filePath, imageBuffer);

    const photoRecord: PhotoRecord = {
      id: photoId,
      filename,
      url: `/uploads/${filename}`,
      timestamp: now,
      createdAt: new Date(now).toISOString(),
      sizeBytes,
      mimeType,
      width: Number(width) || 1280,
      height: Number(height) || 720,
      facingMode: facingMode === "environment" ? "environment" : "user",
      userAgent: userAgent || req.headers["user-agent"] || "Unknown",
      storageProvider: storageProvider === "firebase_storage" ? "firebase_storage" : (storageProvider || "free_server"),
      storagePath: `uploads/${filename}`,
    };

    const photos = readPhotosDb();
    // Filter out if duplicate ID exists, then prepend
    const updatedPhotos = [photoRecord, ...photos.filter((p) => p.id !== photoId)];
    writePhotosDb(updatedPhotos);

    return res.status(201).json({
      success: true,
      message: "Photo uploaded and saved successfully",
      photo: photoRecord,
    });
  } catch (error) {
    console.error("Upload error:", error);
    return res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : "Internal server error during upload",
    });
  }
});

// Delete a photo
app.delete("/api/photos/:id", (req, res) => {
  try {
    const photoId = req.params.id;
    const photos = readPhotosDb();
    const index = photos.findIndex((p) => p.id === photoId);

    if (index === -1) {
      return res.status(404).json({ success: false, error: "Photo not found" });
    }

    const [deletedPhoto] = photos.splice(index, 1);

    // Remove file from disk if it exists
    if (deletedPhoto.filename) {
      const filePath = path.join(UPLOADS_DIR, deletedPhoto.filename);
      if (fs.existsSync(filePath)) {
        try {
          fs.unlinkSync(filePath);
        } catch (unlinkErr) {
          console.warn("Could not delete file from disk:", unlinkErr);
        }
      }
    }

    writePhotosDb(photos);

    return res.json({
      success: true,
      message: "Photo deleted successfully",
      deletedId: photoId,
    });
  } catch (error) {
    console.error("Delete error:", error);
    return res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : "Failed to delete photo",
    });
  }
});

// ----------------- VITE / STATIC SERVING ----------------- //

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Consent Camera server running on http://localhost:${PORT}`);
  });
}

startServer();
