import express from 'express';
import { loginAdmin, loginMahasiswa } from '../controllers/authController.js';

const router = express.Router();

router.post('/admin/login', loginAdmin);
router.post('/student/login', loginMahasiswa);

export default router;