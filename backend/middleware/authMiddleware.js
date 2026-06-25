import jwt from 'jsonwebtoken';

export const verifyToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Format: Bearer <token>

  if (!token) return res.status(403).json({ error: "Akses ditolak, token tidak ada." });

  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) return res.status(401).json({ error: "Token tidak valid atau kedaluwarsa." });
    req.user = decoded; // Menyimpan data user (id, role) ke request
    next();
  });
};

export const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'ADMIN') {
    return res.status(403).json({ error: "Akses ditolak, khusus Admin (Dosen)." });
  }
  next();
};

export const requireStudent = (req, res, next) => {
  if (req.user.role !== 'STUDENT') {
    return res.status(403).json({ error: "Akses ditolak, khusus Mahasiswa." });
  }
  next();
};