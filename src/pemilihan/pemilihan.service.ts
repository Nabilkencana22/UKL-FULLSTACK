import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
  ForbiddenException
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PilihMatakuliahDto } from './dto/pilih-matakuliah.dto';

@Injectable()
export class PemilihanService {
  constructor(private prisma: PrismaService) { }

  // Helper: Parse waktu jadwal untuk cek bentrok
  private parseJadwalTime(jadwal: string): { hari: string, start: string, end: string } {
    const [hari, waktu] = jadwal.split(' ');
    const [start, end] = waktu.split('-');
    return { hari, start, end };
  }

  // Helper: Cek apakah dua jadwal bentrok
  private isJadwalBentrok(jadwal1: string, jadwal2: string): boolean {
    const time1 = this.parseJadwalTime(jadwal1);
    const time2 = this.parseJadwalTime(jadwal2);

    // Jika hari berbeda, tidak bentrok
    if (time1.hari !== time2.hari) {
      return false;
    }

    // Cek overlap waktu
    return (
      (time1.start >= time2.start && time1.start < time2.end) ||
      (time1.end > time2.start && time1.end <= time2.end) ||
      (time1.start <= time2.start && time1.end >= time2.end)
    );
  }

  // Helper: Hitung total SKS dari array matakuliah
  private async calculateTotalSKS(matakuliahIds: number[]): Promise<number> {
    const matakuliahList = await this.prisma.matakuliah.findMany({
      where: {
        id: {
          in: matakuliahIds,
        },
      },
      select: {
        sks: true,
      },
    });

    return matakuliahList.reduce((total, matakuliah) => total + matakuliah.sks, 0);
  }

  // Helper: Cek jadwal bentrok antar matakuliah yang dipilih
  private async checkJadwalBentrok(matakuliahIds: number[], semester: number, tahun_ajaran: string): Promise<{ bentrok: boolean, matakuliah1?: any, matakuliah2?: any }> {
    // Ambil jadwal untuk semua matakuliah yang dipilih
    const jadwalList = await this.prisma.penjadwalan.findMany({
      where: {
        id_matakuliah: {
          in: matakuliahIds,
        },
        semester,
        tahun_ajaran,
      },
      include: {
        matakuliah: {
          select: {
            nama_matakuliah: true,
          },
        },
      },
    });

    // Cek semua kombinasi jadwal
    for (let i = 0; i < jadwalList.length; i++) {
      for (let j = i + 1; j < jadwalList.length; j++) {
        if (this.isJadwalBentrok(jadwalList[i].jadwal, jadwalList[j].jadwal)) {
          return {
            bentrok: true,
            matakuliah1: {
              id: jadwalList[i].id_matakuliah,
              nama: jadwalList[i].matakuliah.nama_matakuliah,
              jadwal: jadwalList[i].jadwal,
            },
            matakuliah2: {
              id: jadwalList[j].id_matakuliah,
              nama: jadwalList[j].matakuliah.nama_matakuliah,
              jadwal: jadwalList[j].jadwal,
            },
          };
        }
      }
    }

    return { bentrok: false };
  }

  // 1. Mahasiswa memilih matakuliah - POST /api/mahasiswa/pilih-matakuliah
  async pilihMatakuliah(pilihMatakuliahDto: PilihMatakuliahDto, userId: number) {
    const { mahasiswa_id, matakuliah_ids } = pilihMatakuliahDto;

    console.log('=== PILIH MATKUL START ===')
    console.log('Mahasiswa ID :', mahasiswa_id)
    console.log('Matakuliah IDs :', matakuliah_ids)

    // Validasi: Pastikan mahasiswa yang login sama dengan yang dipilih
    const mahasiswa = await this.prisma.mahasiswa.findUnique({
      where: { id: mahasiswa_id },
      include: { user: true },
    });

    if (!mahasiswa) {
      throw new NotFoundException(`Mahasiswa dengan ID ${mahasiswa_id} tidak ditemukan`);
    }

    // Validasi: Pastikan user yang login adalah mahasiswa tersebut

    console.log('Mahasiswa data:', mahasiswa);
    console.log('Mahasiswa.userId:', mahasiswa.userId);
    console.log('User ID dari token:', userId);

    // if (!mahasiswa.user || mahasiswa.user.id !== userId) {
    //   throw new ForbiddenException('Anda hanya dapat memilih matakuliah untuk diri sendiri');
    // }

    // Validasi: Matakuliah harus ada
    const matakuliahCount = await this.prisma.matakuliah.count({
      where: {
        id: {
          in: matakuliah_ids,
        },
      },
    });

    if (matakuliahCount !== matakuliah_ids.length) {
      throw new NotFoundException('Beberapa matakuliah tidak ditemukan');
    }

    // Hapus pilihan lama mahasiswa (jika ada)
    await this.prisma.pemilihanMatakuliah.deleteMany({
      where: { mahasiswaId: mahasiswa_id },
    });

    // Validasi: Total SKS minimal 15, maksimal 23
    const totalSKS = await this.calculateTotalSKS(matakuliah_ids);

    if (totalSKS < 15) {
      throw new BadRequestException(`Total SKS kurang dari 15. Total saat ini: ${totalSKS} SKS. Silakan tambah matakuliah.`);
    }

    if (totalSKS > 23) {
      throw new BadRequestException(`Total SKS melebihi 23. Total saat ini: ${totalSKS} SKS. Silakan kurangi matakuliah.`);
    }

    // Validasi: Cek jadwal bentrok (gunakan semester dan tahun ajaran aktif)
    // Untuk contoh, kita pakai semester 1 tahun 2024/2025
    const semesterAktif = 1;
    const tahunAjaranAktif = '2024/2025';

    const cekBentrok = await this.checkJadwalBentrok(
      matakuliah_ids,
      semesterAktif,
      tahunAjaranAktif
    );

    if (cekBentrok.bentrok) {
      throw new ConflictException(
        `Jadwal bentrok antara: ${cekBentrok.matakuliah1.nama} (${cekBentrok.matakuliah1.jadwal}) dan ${cekBentrok.matakuliah2.nama} (${cekBentrok.matakuliah2.jadwal})`
      );
    }

    // Simpan pilihan matakuliah
    const pemilihanData = matakuliah_ids.map(matakuliahId => ({
      mahasiswaId: mahasiswa_id,
      matakuliahId: matakuliahId,
    }));

    await this.prisma.pemilihanMatakuliah.createMany({
      data: pemilihanData,
    });

    // Ambil detail jadwal untuk response
    const jadwalDetail = await this.prisma.penjadwalan.findMany({
      where: {
        id_matakuliah: {
          in: matakuliah_ids,
        },
        semester: semesterAktif,
        tahun_ajaran: tahunAjaranAktif,
      },
      include: {
        matakuliah: {
          select: {
            nama_matakuliah: true,
            sks: true,
          },
        },
        dosen: {
          select: {
            nama_dosen: true,
          },
        },
      },
    });

    // Format response
    const formattedJadwal = jadwalDetail.map(j => ({
      id_matakuliah: j.id_matakuliah,
      nama_matakuliah: j.matakuliah.nama_matakuliah,
      jadwal: j.jadwal,
      ruangan: j.ruangan,
      sks: j.matakuliah.sks,
      nama_dosen: j.dosen.nama_dosen,
    }));

    return {
      status: 'success',
      message: 'Matakuliah berhasil dipilih',
      data: {
        mahasiswa_id,
        matakuliah_ids,
        total_sks: totalSKS,
        jadwal: formattedJadwal,
      },
    };
  }

  // 2. Mahasiswa melihat jadwal - GET /api/mahasiswa/jadwal
  async getJadwalMahasiswa(userId: number) {
    // Cari mahasiswa berdasarkan userId
    console.log
    const mahasiswa = await this.prisma.mahasiswa.findFirst({
      where: { userId: userId},
    });

    if (!mahasiswa) {
      throw new NotFoundException('Data mahasiswa tidak ditemukan');
    }

    // Ambil matakuliah yang dipilih mahasiswa
    const pemilihan = await this.prisma.pemilihanMatakuliah.findMany({
      where: { mahasiswaId: mahasiswa.id },
      include: {
        matakuliah: {
          select: {
            id: true,
            nama_matakuliah: true,
            sks: true,
          },
        },
      },
    });

    if (pemilihan.length === 0) {
      return {
        status: 'success',
        message: 'Belum ada matakuliah terpilih',
        data: {
          mahasiswa_id: mahasiswa.id,
          jadwal: [],
          total_sks: 0,
        },
      };
    }

    // Ambil ID matakuliah yang dipilih
    const matakuliahIds = pemilihan.map(p => p.matakuliah.id);

    // Ambil jadwal untuk matakuliah yang dipilih (semester aktif)
    const semesterAktif = 1;
    const tahunAjaranAktif = '2024/2025';

    const jadwalList = await this.prisma.penjadwalan.findMany({
      where: {
        id_matakuliah: {
          in: matakuliahIds,
        },
        semester: semesterAktif,
        tahun_ajaran: tahunAjaranAktif,
      },
      include: {
        matakuliah: {
          select: {
            nama_matakuliah: true,
            sks: true,
          },
        },
        dosen: {
          select: {
            nama_dosen: true,
          },
        },
      },
      orderBy: [
        { jadwal: 'asc' },
      ],
    });

    // Hitung total SKS
    const totalSKS = jadwalList.reduce((total, j) => total + j.matakuliah.sks, 0);

    // Format response
    const formattedJadwal = jadwalList.map(j => ({
      id_matakuliah: j.id_matakuliah,
      nama_matakuliah: j.matakuliah.nama_matakuliah,
      jadwal: j.jadwal,
      ruangan: j.ruangan,
      sks: j.matakuliah.sks,
      nama_dosen: j.dosen.nama_dosen,
      semester: j.semester,
      tahun_ajaran: j.tahun_ajaran,
    }));

    return {
      status: 'success',
      message: 'Jadwal mahasiswa berhasil diambil',
      data: {
        mahasiswa_id: mahasiswa.id,
        jadwal: formattedJadwal,
        total_sks: totalSKS,
      },
    };
  }

  // 3. Hapus pilihan matakuliah - DELETE /api/mahasiswa/pilih-matakuliah
  async hapusPilihanMatakuliah(userId: number) {
    // Cari mahasiswa berdasarkan userId
    const mahasiswa = await this.prisma.mahasiswa.findFirst({
      where: { userId },
    });

    if (!mahasiswa) {
      throw new NotFoundException('Data mahasiswa tidak ditemukan');
    }

    // Hapus semua pilihan matakuliah mahasiswa
    await this.prisma.pemilihanMatakuliah.deleteMany({
      where: { mahasiswaId: mahasiswa.id },
    });

    return {
      status: 'success',
      message: 'Pilihan matakuliah berhasil dihapus',
    };
  }
}