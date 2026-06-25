import express from 'express';
import multer from 'multer';
import path from 'path';
import { verifyToken, requireAdmin } from '../middleware/authMiddleware.js';
import { createEvent, getEventsByPeriod } from '../controllers/eventController.js';
import { getDashboardAnalytics } from '../controllers/dashboardController.js';
import { uploadDocumentation, exportEventData } from '../controllers/eventActionController.js';

const router = express.Router();

// Setup Multer untuk Upload Gambar (Maks 2MB)
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `dokumentasi-${Date.now()}${ext}`);
  }
});
const upload = multer({ 
  storage, 
  limits: { fileSize: 2 * 1024 * 1024 }, // Limit 2MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error("Gagal: Hanya format gambar yang diizinkan!"));
  }
});

// Terapkan proteksi khusus Admin
router.use(verifyToken, requireAdmin);

// Dashboard
router.get('/dashboard', getDashboardAnalytics);

// Events
router.post('/events', createEvent);
router.get('/events/:periodId', getEventsByPeriod);

// Event Realization (Upload) & Export Excel
router.post('/events/realization', upload.single('image'), uploadDocumentation);
router.get('/events/:eventId/export', exportEventData);

export default router;