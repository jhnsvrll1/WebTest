import { PrismaClient } from '@prisma/client';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc.js';
import timezone from 'dayjs/plugin/timezone.js';

// Setup Timezone GMT+7
dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.tz.setDefault("Asia/Jakarta");

const prisma = new PrismaClient();

// ==========================================
// 1. CLOCK-IN & CLOCK-OUT
// ==========================================
export const clockIn = async (req, res) => {
  const { eventId, mode } = req.body; // mode: 'ONLINE' atau 'ONSITE'
  const userId = req.user.id; // Didapat dari token JWT mahasiswa

  try {
    const event = await prisma.event.findUnique({ where: { id: eventId } });
    if (!event) return res.status(404).json({ error: "Event tidak ditemukan" });

    const now = dayjs().tz("Asia/Jakarta");
    const startTime = dayjs(event.startTime).tz("Asia/Jakarta");
    const endTime = dayjs(event.endTime).tz("Asia/Jakarta");

    // VALIDASI WAKTU: Hanya bisa clock-in saat acara berlangsung
    if (now.isBefore(startTime) || now.isAfter(endTime)) {
      return res.status(403).json({ error: "Gagal: Di luar rentang waktu Clock-In acara." });
    }

    // Cek apakah sudah pernah clock-in
    const existing = await prisma.attendance.findFirst({
      where: { userId, eventId, type: 'CLOCK_IN' }
    });
    if (existing) return res.status(400).json({ error: "Anda sudah Clock-In." });

    const attendance = await prisma.attendance.create({
      data: { userId, eventId, type: 'CLOCK_IN', mode, timestamp: now.toDate() }
    });

    res.json({ message: "Clock-In berhasil", data: attendance });
  } catch (error) {
    res.status(500).json({ error: "Server error saat Clock-In" });
  }
};

export const clockOut = async (req, res) => {
  const { eventId, mode } = req.body;
  const userId = req.user.id;

  try {
    const event = await prisma.event.findUnique({ where: { id: eventId } });
    
    const now = dayjs().tz("Asia/Jakarta");
    const endTime = dayjs(event.endTime).tz("Asia/Jakarta");
    const maxClockOutTime = endTime.add(1, 'hour');

    // VALIDASI WAKTU: Sesudah acara, maksimal 1 jam setelahnya
    if (now.isBefore(endTime) || now.isAfter(maxClockOutTime)) {
      return res.status(403).json({ error: "Gagal: Waktu Clock-Out tidak valid (Maks 1 jam setelah acara)." });
    }

    // Validasi: Harus clock-in dulu baru boleh clock-out
    const hasClockedIn = await prisma.attendance.findFirst({
      where: { userId, eventId, type: 'CLOCK_IN' }
    });
    if (!hasClockedIn) return res.status(400).json({ error: "Gagal: Anda belum melakukan Clock-In." });

    // Cek apakah sudah clock-out
    const existing = await prisma.attendance.findFirst({
      where: { userId, eventId, type: 'CLOCK_OUT' }
    });
    if (existing) return res.status(400).json({ error: "Anda sudah Clock-Out." });

    const attendance = await prisma.attendance.create({
      data: { userId, eventId, type: 'CLOCK_OUT', mode, timestamp: now.toDate() }
    });

    res.json({ message: "Clock-Out berhasil. Silakan isi form feedback.", data: attendance });
  } catch (error) {
    res.status(500).json({ error: "Server error saat Clock-Out" });
  }
};

// ==========================================
// 2. SUBMIT PRE-TEST & POST-TEST
// ==========================================
export const submitTest = async (req, res) => {
  // answers format: { "questionId1": "a", "questionId2": "c" }
  const { eventId, type, answers } = req.body; // type = 'PRE_TEST' atau 'POST_TEST'
  const userId = req.user.id;

  try {
    const event = await prisma.event.findUnique({ 
      where: { id: eventId },
      include: { questions: true } 
    });

    const now = dayjs().tz("Asia/Jakarta");
    const startTime = dayjs(event.startTime).tz("Asia/Jakarta");
    const endTime = dayjs(event.endTime).tz("Asia/Jakarta");
    const maxPostTestTime = endTime.add(1, 'hour');

    // Validasi Waktu berdasarkan Tipe Ujian
    if (type === 'PRE_TEST' && (now.isBefore(startTime) || now.isAfter(endTime))) {
      return res.status(403).json({ error: "Di luar rentang waktu Pre-Test." });
    }
    if (type === 'POST_TEST' && (now.isBefore(endTime) || now.isAfter(maxPostTestTime))) {
      return res.status(403).json({ error: "Di luar rentang waktu Post-Test." });
    }

    // Kalkulasi Skor
    let correctCount = 0;
    const totalQuestions = event.questions.length;
    const resultDetails = []; // Untuk me-reveal jawaban benar/salah dimana

    event.questions.forEach((q) => {
      const userAnswer = answers[q.id];
      const isCorrect = userAnswer === q.answer;
      if (isCorrect) correctCount++;

      resultDetails.push({
        questionId: q.id,
        questionText: q.text,
        userAnswer: userAnswer || "-",
        correctAnswer: q.answer,
        isCorrect
      });
    });

    const score = totalQuestions > 0 ? (correctCount / totalQuestions) * 100 : 0;

    // Simpan ke database
    const testResult = await prisma.testResult.create({
      data: { userId, eventId, type, score }
    });

    // Kembalikan skor dan detail salah/benarnya sesuai requirements
    res.json({
      message: `${type} berhasil disubmit`,
      score,
      details: resultDetails
    });

  } catch (error) {
    res.status(500).json({ error: "Gagal mensubmit tes" });
  }
};