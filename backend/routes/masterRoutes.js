import express from 'express';
import { verifyToken, requireAdmin } from '../middleware/authMiddleware.js';
import { 
  getPeriods, createPeriod, updatePeriod, deletePeriod,
  getClubsByPeriod, createClub, updateClub, deleteClub,
  bulkInsertMembers, getMembersByPeriod
} from '../controllers/masterController.js';

const router = express.Router();

// Terapkan proteksi: Wajib login & Wajib role ADMIN untuk SEMUA rute di bawah ini
router.use(verifyToken, requireAdmin);

// Routes Periode
router.get('/periods', getPeriods);
router.post('/periods', createPeriod);
router.put('/periods/:id', updatePeriod);
router.delete('/periods/:id', deletePeriod);

// Routes Club
router.get('/clubs/:periodId', getClubsByPeriod);
router.post('/clubs', createClub);
router.put('/clubs/:id', updateClub);
router.delete('/clubs/:id', deleteClub);

// Routes Member
router.get('/members/:periodId', getMembersByPeriod);
router.post('/members/bulk', bulkInsertMembers);

export default router;