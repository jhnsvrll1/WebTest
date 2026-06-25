import { PrismaClient } from '@prisma/client';
import ExcelJS from 'exceljs';

const prisma = new PrismaClient();

// ==========================================
// 1. UPLOAD GAMBAR REALIZATION
// ==========================================
export const uploadDocumentation = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "Tidak ada gambar yang diunggah." });
    
    const { eventId } = req.body;
    if (!eventId) return res.status(400).json({ error: "Event ID wajib disertakan." });

    // Update path gambar ke database Event
    const updatedEvent = await prisma.event.update({
      where: { id: eventId },
      data: { documentation: `/uploads/${req.file.filename}` }
    });

    res.json({ message: "Gambar dokumentasi berhasil diunggah", data: updatedEvent });
  } catch (error) {
    res.status(500).json({ error: "Gagal menyimpan dokumentasi." });
  }
};

// ==========================================
// 2. EXPORT DATA KE EXCEL
// ==========================================
export const exportEventData = async (req, res) => {
  const { eventId } = req.params;

  try {
    const event = await prisma.event.findUnique({ where: { id: eventId } });
    if (!event) return res.status(404).json({ error: "Event tidak ditemukan" });

    const workbook = new ExcelJS.Workbook();

    // -- SHEET 1: Data Clock-In & Clock-Out --
    const attendanceData = await prisma.attendance.findMany({
      where: { eventId }, include: { user: true }, orderBy: { timestamp: 'asc' }
    });
    const attSheet = workbook.addWorksheet('Data Kehadiran');
    attSheet.columns = [
      { header: 'NIM / Kode', key: 'nim', width: 15 },
      { header: 'Nama', key: 'name', width: 25 },
      { header: 'Aktivitas', key: 'type', width: 15 },
      { header: 'Mode', key: 'mode', width: 15 },
      { header: 'Waktu (WIB)', key: 'time', width: 25 }
    ];
    attendanceData.forEach(a => attSheet.addRow({
      nim: a.user.nimOrCode, name: a.user.name, type: a.type, mode: a.mode, time: a.timestamp.toLocaleString()
    }));

    // -- SHEET 2: Data Pre-Test & Post-Test --
    const testData = await prisma.testResult.findMany({
      where: { eventId }, include: { user: true }, orderBy: { type: 'asc' }
    });
    const testSheet = workbook.addWorksheet('Data Test');
    testSheet.columns = [
      { header: 'NIM / Kode', key: 'nim', width: 15 },
      { header: 'Nama', key: 'name', width: 25 },
      { header: 'Tipe Ujian', key: 'type', width: 15 },
      { header: 'Skor', key: 'score', width: 10 }
    ];
    testData.forEach(t => testSheet.addRow({
      nim: t.user.nimOrCode, name: t.user.name, type: t.type, score: t.score
    }));

    // -- SHEET 3: Data Feedback --
    const feedbackData = await prisma.feedback.findMany({
      where: { eventId }, include: { user: true }
    });
    const fbSheet = workbook.addWorksheet('Data Feedback');
    fbSheet.columns = [
      { header: 'NIM / Kode', key: 'nim', width: 15 },
      { header: 'Nama', key: 'name', width: 25 },
      { header: 'Rating (1-6)', key: 'rating', width: 15 },
      { header: 'Komentar', key: 'comments', width: 40 }
    ];
    feedbackData.forEach(f => fbSheet.addRow({
      nim: f.user.nimOrCode, name: f.user.name, rating: f.rating, comments: f.comments || '-'
    }));

    // Set Header untuk mengunduh file
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="Laporan_SClass_${event.name.replace(/\s+/g, '_')}.xlsx"`);

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    res.status(500).json({ error: "Gagal melakukan export data Excel." });
  }
};