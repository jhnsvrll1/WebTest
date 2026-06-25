import express from 'express';
import { verifyToken, requireStudent } from '../middleware/authMiddleware.js';
import { clockIn, clockOut, submitTest } from '../controllers/studentActivityController.js';
import { getStudentEvents } from '../controllers/studentController.js';
const router = express.Router();

// Terapkan proteksi: Wajib login & Wajib role STUDENT
router.use(verifyToken, requireStudent);

// Rute Activity Presensi
router.post('/clockin', clockIn);
router.post('/clockout', clockOut);

// Rute Ujian
router.post('/test', submitTest);
// Rute Event Mahasiswa
router.get('/events', getStudentEvents);
export default router;