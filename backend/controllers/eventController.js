import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// ==========================================
// 1. MANAGE EVENT & QUESTIONS
// ==========================================
export const createEvent = async (req, res) => {
  const { name, mode, speaker, date, startTime, endTime, periodId, clubId, questions } = req.body;

  try {
    // Prisma Nested Write: Membuat event sekaligus menyisipkan pertanyaan (jika ada)
    const newEvent = await prisma.event.create({
      data: {
        name,
        mode, // 'ALL' atau 'CLUB'
        speaker: speaker || null,
        date: new Date(date),
        startTime: new Date(startTime),
        endTime: new Date(endTime),
        periodId,
        clubId: mode === 'CLUB' ? clubId : null, // Jika ALL, abaikan clubId
        // Insert pertanyaan HANYA jika mode = ALL dan ada data questions
        questions: (mode === 'ALL' && questions && questions.length > 0) ? {
          create: questions.map(q => ({
            text: q.text,
            optA: q.optA,
            optB: q.optB,
            optC: q.optC,
            optD: q.optD,
            answer: q.answer
          }))
        } : undefined
      },
      include: { questions: true } // Kembalikan data sekalian dengan pertanyaannya
    });

    res.json({ message: "Event berhasil dibuat", data: newEvent });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Gagal membuat event." });
  }
};

export const getEventsByPeriod = async (req, res) => {
  try {
    const events = await prisma.event.findMany({
      where: { periodId: req.params.periodId },
      include: { club: true, questions: true }
    });
    res.json(events);
  } catch (error) {
    res.status(500).json({ error: "Gagal mengambil data event." });
  }
};