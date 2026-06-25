import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes.js';
import masterRoutes from './routes/masterRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import studentRoutes from './routes/studentRoutes.js'; // <-- 1. Tambahkan ini

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

app.use('/api/auth', authRoutes);
app.use('/api/master', masterRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/student', studentRoutes); // <-- 2. Daftarkan rute mahasiswa
app.get('/', (req, res) => {
  res.send('BACKEND READY COK');
});
app.listen(PORT, () => {
  console.log(`🚀 Server S-Class berjalan di http://localhost:${PORT}`);
});