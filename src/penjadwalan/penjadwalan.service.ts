import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePenjadwalanDto } from './dto/create-penjadwalan.dto';
import { UpdatePenjadwalanDto } from './dto/update-penjadwalan.dto';

@Injectable()
export class PenjadwalanService {
  constructor(private prisma: PrismaService) { }

  // Helper: Parse waktu jadwal
  private parseJadwalTime(jadwal: string): { hari: string, start: string, end: string } {
    const [hari, waktu] = jadwal.split(' ');
    const [start, end] = waktu.split('-');
    return { hari, start, end };
  }

  // Helper: Cek bentrok jadwal dosen
  private async checkDosenJadwalBentrok(
    id_dosen: number,
    jadwal: string,
    semester: number,
    tahun_ajaran: string,
    excludeId?: number
  ): Promise<boolean> {
    const { hari, start, end } = this.parseJadwalTime(jadwal);

    // Cek apakah dosen sudah ada jadwal di waktu yang sama
    const existingJadwal = await this.prisma.penjadwalan.findMany({
      where: {
        id_dosen,
        semester,
        tahun_ajaran,
        id: excludeId ? { not: excludeId } : undefined,
        jadwal: {
          startsWith: hari
        }
      },
    });

    // Cek bentrok waktu
    for (const j of existingJadwal) {
      const existingTime = this.parseJadwalTime(j.jadwal);

      // Jika waktu overlap
      if (
        (start >= existingTime.start && start < existingTime.end) ||
        (end > existingTime.start && end <= existingTime.end) ||
        (start <= existingTime.start && end >= existingTime.end)
      ) {
        return true; // Ada bentrok
      }
    }

    return false; // Tidak ada bentrok
  }

  // Helper: Cek bentrok jadwal ruangan
  private async checkRuanganJadwalBentrok(
    ruangan: string,
    jadwal: string,
    semester: number,
    tahun_ajaran: string,
    excludeId?: number
  ): Promise<boolean> {
    const { hari, start, end } = this.parseJadwalTime(jadwal);

    const existingJadwal = await this.prisma.penjadwalan.findMany({
      where: {
        ruangan,
        semester,
        tahun_ajaran,
        id: excludeId ? { not: excludeId } : undefined,
        jadwal: {
          startsWith: hari
        }
      },
    });

    for (const j of existingJadwal) {
      const existingTime = this.parseJadwalTime(j.jadwal);

      if (
        (start >= existingTime.start && start < existingTime.end) ||
        (end > existingTime.start && end <= existingTime.end) ||
        (start <= existingTime.start && end >= existingTime.end)
      ) {
        return true;
      }
    }

    return false;
  }

  // a. Menambah Penjadwalan
  async create(createPenjadwalanDto: CreatePenjadwalanDto) {
    // Cek apakah dosen ada
    const dosen = await this.prisma.dosen.findUnique({
      where: { id: createPenjadwalanDto.id_dosen },
    });

    if (!dosen) {
      throw new NotFoundException(
        `Dosen dengan ID ${createPenjadwalanDto.id_dosen} tidak ditemukan`
      );
    }

    // Cek apakah matakuliah ada BERDASARKAN id_matakuliah
    const matakuliah = await this.prisma.matakuliah.findUnique({
      where: { id_matakuliah: createPenjadwalanDto.id_matakuliah },
    });

    if (!matakuliah) {
      throw new NotFoundException(
        `Matakuliah dengan ID ${createPenjadwalanDto.id_matakuliah} tidak ditemukan`
      );
    }

    // Cek apakah matakuliah sudah dijadwalkan
    const existingMatakuliahJadwal = await this.prisma.penjadwalan.findFirst({
      where: {
        id_matakuliah: createPenjadwalanDto.id_matakuliah, // Gunakan id_matakuliah
        semester: createPenjadwalanDto.semester,
        tahun_ajaran: createPenjadwalanDto.tahun_ajaran,
      },
    });

    if (existingMatakuliahJadwal) {
      throw new ConflictException(
        `Matakuliah ini sudah dijadwalkan di semester ${createPenjadwalanDto.semester} tahun ajaran ${createPenjadwalanDto.tahun_ajaran}`
      );
    }

    // Cek bentrok jadwal dosen
    const dosenBentrok = await this.checkDosenJadwalBentrok(
      createPenjadwalanDto.id_dosen,
      createPenjadwalanDto.jadwal,
      createPenjadwalanDto.semester,
      createPenjadwalanDto.tahun_ajaran
    );

    if (dosenBentrok) {
      throw new ConflictException(
        `Dosen sudah memiliki jadwal di waktu yang sama`
      );
    }

    // Cek bentrok jadwal ruangan
    const ruanganBentrok = await this.checkRuanganJadwalBentrok(
      createPenjadwalanDto.ruangan,
      createPenjadwalanDto.jadwal,
      createPenjadwalanDto.semester,
      createPenjadwalanDto.tahun_ajaran
    );

    if (ruanganBentrok) {
      throw new ConflictException(
        `Ruangan ${createPenjadwalanDto.ruangan} sudah digunakan di waktu yang sama`
      );
    }

    // Buat penjadwalan baru
    const penjadwalan = await this.prisma.penjadwalan.create({
      data: {
        id_dosen: createPenjadwalanDto.id_dosen,
        id_matakuliah: createPenjadwalanDto.id_matakuliah, // Simpan id_matakuliah
        jadwal: createPenjadwalanDto.jadwal,
        ruangan: createPenjadwalanDto.ruangan,
        semester: createPenjadwalanDto.semester,
        tahun_ajaran: createPenjadwalanDto.tahun_ajaran,
      },
      include: {
        dosen: {
          select: {
            nama_dosen: true,
          },
        },
        matakuliah: {
          select: {
            nama_matakuliah: true,
            sks: true,
          },
        },
      },
    });

    return {
      status: 'success',
      message: 'Penjadwalan berhasil ditambahkan',
      data: {
        id: penjadwalan.id,
        id_dosen: penjadwalan.id_dosen,
        id_matakuliah: penjadwalan.id_matakuliah,
        jadwal: penjadwalan.jadwal,
        ruangan: penjadwalan.ruangan,
        semester: penjadwalan.semester,
        tahun_ajaran: penjadwalan.tahun_ajaran,
        nama_dosen: penjadwalan.dosen.nama_dosen,
        nama_matakuliah: penjadwalan.matakuliah.nama_matakuliah,
        sks: penjadwalan.matakuliah.sks,
      },
    };
  }

  // b. Mengambil Semua Data Penjadwalan
  async findAll() {
    const penjadwalanList = await this.prisma.penjadwalan.findMany({
      orderBy: [
        { tahun_ajaran: 'desc' },
        { semester: 'desc' },
        { jadwal: 'asc' },
      ],
      include: {
        dosen: {
          select: {
            nama_dosen: true,
            nidn: true,
          },
        },
        matakuliah: {
          select: {
            nama_matakuliah: true,
            sks: true,
            id_matakuliah: true, // Tambahkan ini
          },
        },
      },
    });

    // Format response
    const formattedData = penjadwalanList.map(jadwal => ({
      id: jadwal.id,
      id_dosen: jadwal.id_dosen,
      id_matakuliah: jadwal.id_matakuliah,
      jadwal: jadwal.jadwal,
      ruangan: jadwal.ruangan,
      semester: jadwal.semester,
      tahun_ajaran: jadwal.tahun_ajaran,
      nama_dosen: jadwal.dosen.nama_dosen,
      nama_matakuliah: jadwal.matakuliah.nama_matakuliah,
      sks: jadwal.matakuliah.sks,
      kode_matakuliah: jadwal.matakuliah.id_matakuliah, // Tambahan untuk clarity
    }));

    return {
      status: 'success',
      message: 'Data penjadwalan berhasil diambil',
      data: formattedData,
    };
  }

  // c. Mengambil Data Penjadwalan by ID
  async findOne(id: number) {
    const penjadwalan = await this.prisma.penjadwalan.findUnique({
      where: { id },
      include: {
        dosen: {
          select: {
            nama_dosen: true,
            nidn: true,
          },
        },
        matakuliah: {
          select: {
            nama_matakuliah: true,
            sks: true,
          },
        },
      },
    });

    if (!penjadwalan) {
      throw new NotFoundException(`Penjadwalan dengan ID ${id} tidak ditemukan`);
    }

    return {
      status: 'success',
      message: 'Data penjadwalan berhasil diambil',
      data: {
        id: penjadwalan.id,
        id_dosen: penjadwalan.id_dosen,
        id_matakuliah: penjadwalan.id_matakuliah,
        jadwal: penjadwalan.jadwal,
        ruangan: penjadwalan.ruangan,
        semester: penjadwalan.semester,
        tahun_ajaran: penjadwalan.tahun_ajaran,
        nama_dosen: penjadwalan.dosen.nama_dosen,
        nama_matakuliah: penjadwalan.matakuliah.nama_matakuliah,
        sks: penjadwalan.matakuliah.sks,
      },
    };
  }

  // d. Mengubah Data Penjadwalan
  async update(id: number, updatePenjadwalanDto: UpdatePenjadwalanDto) {
    // Cek apakah penjadwalan ada
    const penjadwalan = await this.prisma.penjadwalan.findUnique({
      where: { id },
    });

    if (!penjadwalan) {
      throw new NotFoundException(`Penjadwalan dengan ID ${id} tidak ditemukan`);
    }

    // Jika ada update id_dosen, cek apakah dosen ada
    if (updatePenjadwalanDto.id_dosen) {
      const dosen = await this.prisma.dosen.findUnique({
        where: { id: updatePenjadwalanDto.id_dosen },
      });

      if (!dosen) {
        throw new NotFoundException(
          `Dosen dengan ID ${updatePenjadwalanDto.id_dosen} tidak ditemukan`
        );
      }
    }

    // Jika ada update id_matakuliah, cek apakah matakuliah ada
    if (updatePenjadwalanDto.id_matakuliah) {
      const matakuliah = await this.prisma.matakuliah.findUnique({
        where: { id: updatePenjadwalanDto.id_matakuliah },
      });

      if (!matakuliah) {
        throw new NotFoundException(
          `Matakuliah dengan ID ${updatePenjadwalanDto.id_matakuliah} tidak ditemukan`
        );
      }

      // Cek jika matakuliah sudah dijadwalkan di semester & tahun yang sama
      if (updatePenjadwalanDto.semester || updatePenjadwalanDto.tahun_ajaran) {
        const semester = updatePenjadwalanDto.semester || penjadwalan.semester;
        const tahun_ajaran = updatePenjadwalanDto.tahun_ajaran || penjadwalan.tahun_ajaran;

        const existingMatakuliahJadwal = await this.prisma.penjadwalan.findFirst({
          where: {
            id_matakuliah: updatePenjadwalanDto.id_matakuliah,
            semester,
            tahun_ajaran,
            id: { not: id },
          },
        });

        if (existingMatakuliahJadwal) {
          throw new ConflictException(
            `Matakuliah ini sudah dijadwalkan di semester ${semester} tahun ajaran ${tahun_ajaran}`
          );
        }
      }
    }

    // Cek bentrok jadwal dosen jika ada perubahan
    if (updatePenjadwalanDto.jadwal || updatePenjadwalanDto.id_dosen) {
      const id_dosen = updatePenjadwalanDto.id_dosen || penjadwalan.id_dosen;
      const jadwal = updatePenjadwalanDto.jadwal || penjadwalan.jadwal;
      const semester = updatePenjadwalanDto.semester || penjadwalan.semester;
      const tahun_ajaran = updatePenjadwalanDto.tahun_ajaran || penjadwalan.tahun_ajaran;

      const dosenBentrok = await this.checkDosenJadwalBentrok(
        id_dosen,
        jadwal,
        semester,
        tahun_ajaran,
        id
      );

      if (dosenBentrok) {
        throw new ConflictException(`Dosen sudah memiliki jadwal di waktu yang sama`);
      }
    }

    // Cek bentrok jadwal ruangan jika ada perubahan
    if (updatePenjadwalanDto.jadwal || updatePenjadwalanDto.ruangan) {
      const ruangan = updatePenjadwalanDto.ruangan || penjadwalan.ruangan;
      const jadwal = updatePenjadwalanDto.jadwal || penjadwalan.jadwal;
      const semester = updatePenjadwalanDto.semester || penjadwalan.semester;
      const tahun_ajaran = updatePenjadwalanDto.tahun_ajaran || penjadwalan.tahun_ajaran;

      const ruanganBentrok = await this.checkRuanganJadwalBentrok(
        ruangan,
        jadwal,
        semester,
        tahun_ajaran,
        id
      );

      if (ruanganBentrok) {
        throw new ConflictException(
          `Ruangan ${ruangan} sudah digunakan di waktu yang sama`
        );
      }
    }

    // Update penjadwalan
    const updatedPenjadwalan = await this.prisma.penjadwalan.update({
      where: { id },
      data: updatePenjadwalanDto,
      include: {
        dosen: {
          select: {
            nama_dosen: true,
          },
        },
        matakuliah: {
          select: {
            nama_matakuliah: true,
            sks: true,
          },
        },
      },
    });

    return {
      status: 'success',
      message: 'Penjadwalan berhasil diupdate',
      data: {
        id: updatedPenjadwalan.id,
        id_dosen: updatedPenjadwalan.id_dosen,
        id_matakuliah: updatedPenjadwalan.id_matakuliah,
        jadwal: updatedPenjadwalan.jadwal,
        ruangan: updatedPenjadwalan.ruangan,
        semester: updatedPenjadwalan.semester,
        tahun_ajaran: updatedPenjadwalan.tahun_ajaran,
        nama_dosen: updatedPenjadwalan.dosen.nama_dosen,
        nama_matakuliah: updatedPenjadwalan.matakuliah.nama_matakuliah,
        sks: updatedPenjadwalan.matakuliah.sks,
      },
    };
  }

  // e. Menghapus Data Penjadwalan
  async remove(id: number) {
    // Cek apakah penjadwalan ada
    const penjadwalan = await this.prisma.penjadwalan.findUnique({
      where: { id },
    });

    if (!penjadwalan) {
      throw new NotFoundException(`Penjadwalan dengan ID ${id} tidak ditemukan`);
    }

    // Hapus penjadwalan
    await this.prisma.penjadwalan.delete({
      where: { id },
    });

    return {
      status: 'success',
      message: 'Penjadwalan berhasil dihapus',
    };
  }

  // f. Filter penjadwalan by semester & tahun ajaran
  async findBySemester(semester: number, tahun_ajaran: string) {
    const penjadwalanList = await this.prisma.penjadwalan.findMany({
      where: {
        semester,
        tahun_ajaran,
      },
      orderBy: {
        jadwal: 'asc',
      },
      include: {
        dosen: {
          select: {
            nama_dosen: true,
            nidn: true,
          },
        },
        matakuliah: {
          select: {
            nama_matakuliah: true,
            sks: true,
          },
        },
      },
    });

    const formattedData = penjadwalanList.map(jadwal => ({
      id: jadwal.id,
      id_dosen: jadwal.id_dosen,
      id_matakuliah: jadwal.id_matakuliah,
      jadwal: jadwal.jadwal,
      ruangan: jadwal.ruangan,
      semester: jadwal.semester,
      tahun_ajaran: jadwal.tahun_ajaran,
      nama_dosen: jadwal.dosen.nama_dosen,
      nama_matakuliah: jadwal.matakuliah.nama_matakuliah,
      sks: jadwal.matakuliah.sks,
    }));

    return {
      status: 'success',
      message: `Data penjadwalan semester ${semester} tahun ajaran ${tahun_ajaran} berhasil diambil`,
      data: formattedData,
    };
  }
}