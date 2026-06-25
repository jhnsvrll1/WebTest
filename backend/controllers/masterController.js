import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// ==========================================
// 1. MANAGE S-CLASS PERIODE
// ==========================================
export const getPeriods = async (req, res) => {
  try {
    const periods = await prisma.period.findMany({ orderBy: { name: 'desc' } });
    res.json(periods);
  } catch (error) {
    res.status(500).json({ error: "Gagal mengambil data periode" });
  }
};

export const createPeriod = async (req, res) => {
  try {
    const period = await prisma.period.create({ data: { name: req.body.name } });
    res.json({ message: "Periode berhasil dibuat", data: period });
  } catch (error) {
    res.status(500).json({ error: "Gagal membuat periode" });
  }
};

export const updatePeriod = async (req, res) => {
  try {
    const period = await prisma.period.update({
      where: { id: req.params.id },
      data: { name: req.body.name }
    });
    res.json({ message: "Periode berhasil diupdate", data: period });
  } catch (error) {
    res.status(500).json({ error: "Gagal update periode" });
  }
};

export const deletePeriod = async (req, res) => {
  try {
    // Validasi: Tolak hapus jika sudah ada Club atau Event yang terikat
    const clubCount = await prisma.club.count({ where: { periodId: req.params.id } });
    const eventCount = await prisma.event.count({ where: { periodId: req.params.id } });

    if (clubCount > 0 || eventCount > 0) {
      return res.status(400).json({ error: "Gagal: Periode ini sudah memiliki Club atau Event yang aktif." });
    }

    await prisma.period.delete({ where: { id: req.params.id } });
    res.json({ message: "Periode berhasil dihapus" });
  } catch (error) {
    res.status(500).json({ error: "Gagal menghapus periode" });
  }
};

// ==========================================
// 2. MANAGE CLUB
// ==========================================
export const getClubsByPeriod = async (req, res) => {
  try {
    const clubs = await prisma.club.findMany({
      where: { periodId: req.params.periodId } // Harus pilih periode dulu
    });
    res.json(clubs);
  } catch (error) {
    res.status(500).json({ error: "Gagal mengambil data club" });
  }
};

export const createClub = async (req, res) => {
  try {
    const club = await prisma.club.create({
      data: { name: req.body.name, periodId: req.body.periodId }
    });
    res.json({ message: "Club berhasil dibuat", data: club });
  } catch (error) {
    res.status(500).json({ error: "Gagal membuat club" });
  }
};

export const updateClub = async (req, res) => {
  try {
    const club = await prisma.club.update({
      where: { id: req.params.id },
      data: { name: req.body.name }
    });
    res.json({ message: "Club berhasil diupdate", data: club });
  } catch (error) {
    res.status(500).json({ error: "Gagal update club" });
  }
};

export const deleteClub = async (req, res) => {
  try {
    // Validasi: Tolak hapus jika sudah ada Member di dalam club ini
    const memberCount = await prisma.user.count({ where: { clubId: req.params.id } });
    
    if (memberCount > 0) {
      return res.status(400).json({ error: "Gagal: Club tidak bisa dihapus karena sudah memiliki member." });
    }

    await prisma.club.delete({ where: { id: req.params.id } });
    res.json({ message: "Club berhasil dihapus" });
  } catch (error) {
    res.status(500).json({ error: "Gagal menghapus club" });
  }
};

// ==========================================
// 3. MANAGE S-CLASS MEMBER (BULK INSERT)
// ==========================================
export const bulkInsertMembers = async (req, res) => {
  const { periodId, bulkData } = req.body;
  
  if (!periodId || !bulkData) {
    return res.status(400).json({ error: "Period ID dan data teks wajib diisi." });
  }

  try {
    // Parsing text area per baris
    const lines = bulkData.split('\n').filter(line => line.trim() !== '');
    
    const insertPromises = lines.map(async (line) => {
      // Format: NIM, Nama, Email, Club
      const [nim, name, email, clubName] = line.split(',').map(item => item?.trim());

      let clubId = null;
      if (clubName) {
        // Cari ID club berdasarkan nama dan periode yang dipilih
        const club = await prisma.club.findFirst({
          where: { name: clubName, periodId: periodId }
        });
        if (club) clubId = club.id;
      }

      // Upsert: Jika NIM sudah ada, update datanya. Jika belum, buat baru.
      return prisma.user.upsert({
        where: { nimOrCode: nim },
        update: { name, email, clubId },
        create: { nimOrCode: nim, name, email, clubId, role: 'STUDENT' }
      });
    });

    await Promise.all(insertPromises);
    res.json({ message: `Berhasil mengimpor ${lines.length} member.` });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Terjadi kesalahan format saat memproses data teks." });
  }
};

export const getMembersByPeriod = async (req, res) => {
  try {
    // Mengambil mahasiswa yang tergabung dalam club di periode tertentu
    const members = await prisma.user.findMany({
      where: { 
        role: 'STUDENT',
        OR: [
          { club: { periodId: req.params.periodId } },
          { clubId: null } // Sertakan juga mahasiswa yang belum tergabung di club manapun
        ]
      },
      include: { club: true } // Tarik sekalian data nama club-nya
    });
    res.json(members);
  } catch (error) {
    res.status(500).json({ error: "Gagal mengambil data member" });
  }
};