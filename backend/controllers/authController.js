import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';

const prisma = new PrismaClient();

export const loginAdmin = async (req, res) => {
  const { username, password } = req.body; // username adalah Kode Dosen

  try {
    // Validasi format password admin (diulang 3x dengan spasi)
    const expectedPassword = `${username} ${username} ${username}`;
    if (password !== expectedPassword) {
      return res.status(401).json({ error: "Password Admin salah." });
    }

    // Cari Dosen di database
    const user = await prisma.user.findUnique({
      where: { nimOrCode: username }
    });

    if (!user || user.role !== 'ADMIN') {
      return res.status(404).json({ error: "Akun Admin tidak ditemukan." });
    }

    // Generate JWT Token
    const token = jwt.sign(
      { id: user.id, role: user.role, nimOrCode: user.nimOrCode },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.json({ message: "Login Admin berhasil", token, role: user.role });
  } catch (error) {
    res.status(500).json({ error: "Terjadi kesalahan pada server." });
  }
};

export const loginMahasiswa = async (req, res) => {
  const { email, password } = req.body; // password adalah NIM

  try {
    // Cari mahasiswa berdasarkan email
    const user = await prisma.user.findUnique({
      where: { email: email }
    });

    if (!user || user.role !== 'STUDENT') {
      return res.status(404).json({ error: "Akun Mahasiswa tidak ditemukan." });
    }

    // Validasi password mahasiswa (Password = nimOrCode)
    if (password !== user.nimOrCode) {
      return res.status(401).json({ error: "Password Mahasiswa salah. Gunakan NIM." });
    }

    // Generate JWT Token
    const token = jwt.sign(
      { id: user.id, role: user.role, email: user.email, nimOrCode: user.nimOrCode },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.json({ message: "Login Mahasiswa berhasil", token, role: user.role, name: user.name });
  } catch (error) {
    res.status(500).json({ error: "Terjadi kesalahan pada server." });
  }
};