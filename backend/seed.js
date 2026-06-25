import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  // Bikin akun Admin [cite: 7]
  await prisma.user.upsert({
    where: { nimOrCode: 'D7018' },
    update: {},
    create: { nimOrCode: 'D7018', name: 'Bapak Dosen', role: 'ADMIN' },
  });

  // Bikin akun Mahasiswa [cite: 73, 74]
  await prisma.user.upsert({
    where: { email: 'shania.priccilia@binus.ac.id' },
    update: {},
    create: { 
      nimOrCode: '2800000000', 
      name: 'Shania Priccilia', 
      email: 'shania.priccilia@binus.ac.id', 
      role: 'STUDENT' 
    },
  });
  console.log('✅ Seed data berhasil dibuat!');
}

main().catch(e => console.error(e)).finally(() => prisma.$disconnect());