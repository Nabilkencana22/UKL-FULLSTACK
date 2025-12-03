import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { AuthService } from './auth/auth.service';
import { PrismaService } from './prisma/prisma.service';
import * as bcrypt from 'bcrypt';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
  }));

  app.setGlobalPrefix('api');
  app.enableCors();

  // Create default users
  const authService = app.get(AuthService);
  await authService.createDefaultUsers();

  const port = process.env.PORT || 3000;
  await app.listen(port);

  console.log('🚀 ============================================');
  console.log('🚀 SISTEM PENJADWALAN PERKULIAHAN API');
  console.log('🚀 ============================================');
  console.log(`📡 URL: http://localhost:${port}`);
  console.log(`🌍 Mode: ${process.env.NODE_ENV}`);

  console.log('');
  console.log('👤 DEFAULT USERS (Auto-created):');
  console.log('   👑 Admin:      username=admin, password=admin123');
  console.log('   👨‍🎓 Mahasiswa 1: username=mahasiswa1, password=mahasiswa123');
  console.log('   👩‍🎓 Mahasiswa 2: username=mahasiswa2, password=mahasiswa123');
  console.log('');

  if (process.env.ALLOW_NO_AUTH === 'true') {
    console.log('🔥 NO AUTH MODE: ENABLED');
    console.log('   All endpoints accessible without token');
  } else {
    console.log('🔐 NORMAL MODE: ENABLED');
    console.log('   Login required for protected endpoints');
  }

  console.log('');
  console.log('📋 Testing URLs:');
  console.log(`   🔐 Login:      POST http://localhost:${port}/api/auth/login`);
  console.log(`   👨‍🏫 Dosen:      GET http://localhost:${port}/api/dosen`);
  console.log(`   📚 Matakuliah: GET http://localhost:${port}/api/matakuliah`);
  console.log('🚀 ============================================');
}


async function seedDosenData(prisma: PrismaService) {
  const dosenCount = await prisma.dosen.count();

  if (dosenCount === 0) {
    // Tambahkan data dosen contoh
    const dosenData = [
      {
        nidn: 12345678,
        nama_dosen: 'Dr. Budi Santoso, M.Kom',
        jenis_kelamin: 'L',
        alamat: 'Jl. Merdeka No. 123, Malang',
      },
      {
        nidn: 87654321,
        nama_dosen: 'Prof. Siti Aminah, M.Sc',
        jenis_kelamin: 'P',
        alamat: 'Jl. Diponegoro No. 45, Malang',
      },
      {
        nidn: 11223344,
        nama_dosen: 'Ir. Joko Widodo, M.T',
        jenis_kelamin: 'L',
        alamat: 'Jl. Surabaya No. 67, Malang',
      },
    ];

    for (const dosen of dosenData) {
      await prisma.dosen.create({
        data: dosen,
      });
    }

    console.log('Data dosen contoh berhasil ditambahkan');
  }
}

async function seedMatakuliahData(prisma: PrismaService) {
  const matakuliahCount = await prisma.matakuliah.count();

  if (matakuliahCount === 0) {
    // Ambil dosen yang sudah ada
    const dosenList = await prisma.dosen.findMany();

    if (dosenList.length === 0) {
      console.log('Tidak ada dosen, skip seed matakuliah');
      return;
    }

    // Data matakuliah contoh
    const matakuliahData = [
      {
        id_matakuliah: 101,
        nama_matakuliah: 'Pemrograman Web',
        id_dosen: dosenList[0].id,
        sks: 3,
      },
      {
        id_matakuliah: 102,
        nama_matakuliah: 'Basis Data',
        id_dosen: dosenList[0].id,
        sks: 3,
      },
      {
        id_matakuliah: 103,
        nama_matakuliah: 'Algoritma dan Struktur Data',
        id_dosen: dosenList[1].id,
        sks: 4,
      },
      {
        id_matakuliah: 104,
        nama_matakuliah: 'Jaringan Komputer',
        id_dosen: dosenList[1].id,
        sks: 3,
      },
      {
        id_matakuliah: 105,
        nama_matakuliah: 'Sistem Operasi',
        id_dosen: dosenList[2].id,
        sks: 3,
      },
      {
        id_matakuliah: 106,
        nama_matakuliah: 'Pemrograman Berorientasi Objek',
        id_dosen: dosenList[2].id,
        sks: 4,
      },
    ];

    for (const matakuliah of matakuliahData) {
      await prisma.matakuliah.create({
        data: matakuliah,
      });
    }

    console.log('Data matakuliah contoh berhasil ditambahkan');
  }
}

async function seedMahasiswaData(prisma: PrismaService) {
  const mahasiswaCount = await prisma.mahasiswa.count();

  if (mahasiswaCount === 0) {
    const hashedPassword = await bcrypt.hash('mahasiswa123', 10);

    // Data mahasiswa contoh
    const mahasiswaData = [
      {
        nim: '20230001',
        nama_mahasiswa: 'Andi Wijaya',
        jenis_kelamin: 'L',
        jurusan: 'Teknik Informatika',
        username: 'andi2023',
        password: hashedPassword,
      },
      {
        nim: '20230002',
        nama_mahasiswa: 'Sari Dewi',
        jenis_kelamin: 'P',
        jurusan: 'Sistem Informasi',
        username: 'sari2023',
        password: hashedPassword,
      },
      {
        nim: '20230003',
        nama_mahasiswa: 'Budi Santoso',
        jenis_kelamin: 'L',
        jurusan: 'Teknik Komputer',
        username: 'budi2023',
        password: hashedPassword,
      },
      {
        nim: '20230004',
        nama_mahasiswa: 'Rina Melati',
        jenis_kelamin: 'P',
        jurusan: 'Teknik Informatika',
        username: 'rina2023',
        password: hashedPassword,
      },
    ];

    for (const data of mahasiswaData) {
      // Buat dalam transaction
      await prisma.$transaction(async (tx) => {
        // 1. Buat user
        const user = await tx.user.create({
          data: {
            username: data.username,
            password: data.password,
            role: 'mahasiswa',
          },
        });

        // 2. Buat mahasiswa
        await tx.mahasiswa.create({
          data: {
            nim: data.nim,
            nama_mahasiswa: data.nama_mahasiswa,
            jenis_kelamin: data.jenis_kelamin,
            jurusan: data.jurusan,
            userId: user.id,
          },
        });
      });
    }

    console.log('Data mahasiswa contoh berhasil ditambahkan');

    // Show login credentials
    console.log('\n=== Credentials for Testing ===');
    console.log('Admin: username=admin, password=admin123');
    console.log('Mahasiswa 1: username=andi2023, password=mahasiswa123');
    console.log('Mahasiswa 2: username=sari2023, password=mahasiswa123');
    console.log('==============================\n');
  }
}

async function seedPenjadwalanData(prisma: PrismaService) {
  const penjadwalanCount = await prisma.penjadwalan.count();

  if (penjadwalanCount === 0) {
    // Ambil beberapa matakuliah
    const matakuliahList = await prisma.matakuliah.findMany({
      take: 6,
    });

    if (matakuliahList.length === 0) {
      console.log('Tidak ada matakuliah, skip seed penjadwalan');
      return;
    }

    // Data penjadwalan contoh
    const penjadwalanData = [
      {
        id_dosen: matakuliahList[0].id_dosen,
        id_matakuliah: matakuliahList[0].id_matakuliah, // Gunakan id_matakuliah
        jadwal: 'Senin 08:00-10:00',
        ruangan: 'A101',
        semester: 1,
        tahun_ajaran: '2024/2025',
      },
      {
        id_dosen: matakuliahList[1].id_dosen,
        id_matakuliah: matakuliahList[1].id_matakuliah, // Gunakan id_matakuliah
        jadwal: 'Senin 10:00-12:00',
        ruangan: 'A102',
        semester: 1,
        tahun_ajaran: '2024/2025',
      },
      {
        id_dosen: matakuliahList[2].id_dosen,
        id_matakuliah: matakuliahList[2].id_matakuliah, // Gunakan id_matakuliah
        jadwal: 'Selasa 08:00-10:00',
        ruangan: 'B201',
        semester: 1,
        tahun_ajaran: '2024/2025',
      },
      {
        id_dosen: matakuliahList[3].id_dosen,
        id_matakuliah: matakuliahList[3].id_matakuliah, // Gunakan id_matakuliah
        jadwal: 'Selasa 13:00-15:00',
        ruangan: 'B202',
        semester: 1,
        tahun_ajaran: '2024/2025',
      },
      {
        id_dosen: matakuliahList[4].id_dosen,
        id_matakuliah: matakuliahList[4].id_matakuliah, // Gunakan id_matakuliah
        jadwal: 'Rabu 08:00-10:00',
        ruangan: 'C301',
        semester: 2,
        tahun_ajaran: '2024/2025',
      },
      {
        id_dosen: matakuliahList[5].id_dosen,
        id_matakuliah: matakuliahList[5].id_matakuliah, // Gunakan id_matakuliah
        jadwal: 'Rabu 10:00-12:00',
        ruangan: 'C302',
        semester: 2,
        tahun_ajaran: '2024/2025',
      },
    ];

    for (const jadwal of penjadwalanData) {
      await prisma.penjadwalan.create({
        data: {
          id_dosen: jadwal.id_dosen,
          id_matakuliah: jadwal.id_matakuliah, // Masukkan id_matakuliah
          jadwal: jadwal.jadwal,
          ruangan: jadwal.ruangan,
          semester: jadwal.semester,
          tahun_ajaran: jadwal.tahun_ajaran,
        },
      });
    }

    console.log('Data penjadwalan contoh berhasil ditambahkan');
  }
}



bootstrap();