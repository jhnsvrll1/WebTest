// Tambahkan baris ini di baris paling atas file
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();


export const getStudentEvents = async (req, res) => {
  try {
    const now = new Date().getTime(); // Konversi sekarang ke milidetik
    
    const allEvents = await prisma.event.findMany({
      orderBy: { startTime: 'asc' }
    });
    
    const categorized = {
      ongoing: allEvents.filter(e => {
        const start = new Date(e.startTime).getTime();
        const end = new Date(e.endTime).getTime();
        return start <= now && end >= now;
      }),
      upcoming: allEvents.filter(e => new Date(e.startTime).getTime() > now),
      past: allEvents.filter(e => new Date(e.endTime).getTime() < now)
    };
    
    res.json(categorized);
  } catch (error) {
    console.error("Error fetching events:", error); // Penting untuk cek error di terminal
    res.status(500).json({ error: "Gagal mengambil data event" });
  }
};