import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const PASSING_GRADE = 70; // Standar kelulusan test

export const getDashboardAnalytics = async (req, res) => {
  const { periodId, eventId } = req.query;

  if (!periodId || !eventId) {
    return res.status(400).json({ error: "periodId dan eventId wajib dikirim." });
  }

  try {
    // --- A. DATA KEHADIRAN (Hadir vs Tidak Hadir) ---
    // Hitung total mahasiswa yang berhak hadir (berdasarkan mode event ALL / CLUB)
    const event = await prisma.event.findUnique({ where: { id: eventId } });
    let totalTargetStudents = 0;
    if (event.mode === 'ALL') {
      totalTargetStudents = await prisma.user.count({ where: { role: 'STUDENT', club: { periodId } } });
    } else {
      totalTargetStudents = await prisma.user.count({ where: { role: 'STUDENT', clubId: event.clubId } });
    }

    // Hitung yang sudah Clock-In
    const hadirCount = await prisma.attendance.count({
      where: { eventId, type: 'CLOCK_IN' }
    });
    const attendanceData = { hadir: hadirCount, tidakHadir: totalTargetStudents - hadirCount };

    // --- B. DATA FEEDBACK (Pie Chart & Rata-rata) ---
    const feedbackDistribution = await prisma.feedback.groupBy({
      by: ['rating'],
      where: { eventId },
      _count: { rating: true }
    });
    
    const feedbackAvgRaw = await prisma.feedback.aggregate({
      where: { eventId },
      _avg: { rating: true }
    });
    const feedbackAvg = feedbackAvgRaw._avg.rating ? feedbackAvgRaw._avg.rating.toFixed(1) : 0;

    // --- C. DATA PRE-TEST & POST-TEST (Bar & Line Chart) ---
    const allTests = await prisma.testResult.findMany({ where: { eventId } });
    
    const preTests = allTests.filter(t => t.type === 'PRE_TEST');
    const postTests = allTests.filter(t => t.type === 'POST_TEST');

    const testAnalytics = {
      preTest: {
        lulus: preTests.filter(t => t.score >= PASSING_GRADE).length,
        tidakLulus: preTests.filter(t => t.score < PASSING_GRADE).length,
        rataRata: preTests.length > 0 ? preTests.reduce((a, b) => a + b.score, 0) / preTests.length : 0
      },
      postTest: {
        lulus: postTests.filter(t => t.score >= PASSING_GRADE).length,
        tidakLulus: postTests.filter(t => t.score < PASSING_GRADE).length,
        rataRata: postTests.length > 0 ? postTests.reduce((a, b) => a + b.score, 0) / postTests.length : 0
      }
    };

    // --- KIRIM SEMUA DATA KE FRONTEND ---
    res.json({
      attendance: attendanceData,
      feedback: {
        average: parseFloat(feedbackAvg),
        distribution: feedbackDistribution // [{ rating: 5, _count: { rating: 10 } }, ...]
      },
      tests: testAnalytics
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Gagal menarik data dashboard." });
  }
};