import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AnalisisRequestDto } from './dto/analisis-request.dto';

@Injectable()
export class AnalisisService {
  constructor(private prisma: PrismaService) { }

  // Helper: Ambil semester aktif dan tahun ajaran aktif
  private getDefaultParams(tahun_ajaran?: string, semester?: number) {
    // Jika tidak diisi, gunakan default
    const defaultTahunAjaran = '2024/2025';
    const defaultSemester = 1;

    return {
      tahun_ajaran: tahun_ajaran || defaultTahunAjaran,
      semester: semester || defaultSemester,
    };
  }

  // 1. Analisis: Matakuliah & Dosen Paling banyak Dipilih
  async getTopMatakuliahDosen(analisisRequestDto: AnalisisRequestDto) {
    const { tahun_ajaran, semester, limit = 10 } = analisisRequestDto;

    // Gunakan parameter atau default
    const params = this.getDefaultParams(tahun_ajaran, semester);

    // Query 1: Matakuliah paling banyak dipilih
    const topMatakuliah = await this.prisma.pemilihanMatakuliah.groupBy({
      by: ['matakuliahId'],
      where: {
        // Jika ingin filter berdasarkan jadwal aktif, bisa ditambahkan relasi ke penjadwalan
        matakuliah: {
          penjadwalan: {
            some: {
              semester: params.semester,
              tahun_ajaran: params.tahun_ajaran,
            },
          },
        },
      },
      _count: {
        matakuliahId: true,
      },
      orderBy: {
        _count: {
          matakuliahId: 'desc',
        },
      },
      take: limit,
    });

    // Ambil detail matakuliah dan dosen
    const matakuliahIds = topMatakuliah.map(item => item.matakuliahId);

    const matakuliahDetails = await this.prisma.matakuliah.findMany({
      where: {
        id: {
          in: matakuliahIds,
        },
      },
      include: {
        dosen: {
          select: {
            id: true,
            nama_dosen: true,
          },
        },
        _count: {
          select: {
            pemilihan: true,
          },
        },
      },
    });

    // Format data matakuliah
    const formattedMatakuliah = matakuliahDetails.map(matakuliah => {
      const countItem = topMatakuliah.find(
        item => item.matakuliahId === matakuliah.id
      );

      return {
        id_matakuliah: matakuliah.id,
        nama_matakuliah: matakuliah.nama_matakuliah,
        id_dosen: matakuliah.id_dosen,
        nama_dosen: matakuliah.dosen.nama_dosen,
        total_mahasiswa_memilih: countItem?._count.matakuliahId || 0,
        total_sks_diambil: (countItem?._count.matakuliahId || 0) * matakuliah.sks,
      };
    });

    // Query 2: Dosen dengan matakuliah paling banyak dipilih
    const topDosen = await this.prisma.pemilihanMatakuliah.groupBy({
      by: ['matakuliahId'],
      where: {
        matakuliah: {
          penjadwalan: {
            some: {
              semester: params.semester,
              tahun_ajaran: params.tahun_ajaran,
            },
          },
        },
      },
      _count: {
        matakuliahId: true,
      },
      orderBy: {
        _count: {
          matakuliahId: 'desc',
        },
      },
      take: limit,
    });

    // Ambil dosen dari matakuliah terpilih
    const dosenIds = [...new Set(
      matakuliahDetails.map(m => m.id_dosen)
    )];

    const dosenDetails = await this.prisma.dosen.findMany({
      where: {
        id: {
          in: dosenIds,
        },
      },
      include: {
        matakuliah: {
          include: {
            _count: {
              select: {
                pemilihan: true,
              },
            },
          },
        },
      },
    });

    // Format data dosen
    const formattedDosen = dosenDetails.map(dosen => {
      // Hitung total mahasiswa yang memilih matakuliah dosen ini
      let totalMahasiswaMemilih = 0;
      let totalPengambilanMatakuliah = 0;

      dosen.matakuliah.forEach(matakuliah => {
        const countItem = topMatakuliah.find(
          item => item.matakuliahId === matakuliah.id
        );

        if (countItem) {
          totalMahasiswaMemilih += countItem._count.matakuliahId;
          totalPengambilanMatakuliah += matakuliah._count.pemilihan;
        }
      });

      return {
        id_dosen: dosen.id,
        nama_dosen: dosen.nama_dosen,
        total_mahasiswa_memilih: totalMahasiswaMemilih,
        total_matakuliah_diampu: dosen.matakuliah.length,
        total_pengambilan_matakuliah: totalPengambilanMatakuliah,
      };
    });

    // Urutkan dosen berdasarkan total mahasiswa memilih
    formattedDosen.sort((a, b) => b.total_mahasiswa_memilih - a.total_mahasiswa_memilih);

    return {
      status: 'success',
      message: 'Data analisis berhasil diambil',
      data: {
        top_matakuliah: formattedMatakuliah,
        top_dosen: formattedDosen.slice(0, limit), // Ambil sesuai limit
        metadata: {
          tahun_ajaran: params.tahun_ajaran,
          semester: params.semester,
          limit,
          total_records: {
            matakuliah: formattedMatakuliah.length,
            dosen: formattedDosen.length,
          },
        },
      },
    };
  }

  // 2. Statistik Dashboard (Bonus)
  async getDashboardStats() {
    // Total mahasiswa
    const totalMahasiswa = await this.prisma.mahasiswa.count();

    // Total dosen
    const totalDosen = await this.prisma.dosen.count();

    // Total matakuliah
    const totalMatakuliah = await this.prisma.matakuliah.count();

    // Total pemilihan aktif (semester ini)
    const params = this.getDefaultParams();
    const totalPemilihan = await this.prisma.pemilihanMatakuliah.count({
      where: {
        matakuliah: {
          penjadwalan: {
            some: {
              semester: params.semester,
              tahun_ajaran: params.tahun_ajaran,
            },
          },
        },
      },
    });

    // Rata-rata SKS per mahasiswa
    const pemilihanWithSKS = await this.prisma.pemilihanMatakuliah.findMany({
      where: {
        matakuliah: {
          penjadwalan: {
            some: {
              semester: params.semester,
              tahun_ajaran: params.tahun_ajaran,
            },
          },
        },
      },
      include: {
        matakuliah: {
          select: {
            sks: true,
          },
        },
      },
    });

    const totalSKS = pemilihanWithSKS.reduce((sum, item) => sum + item.matakuliah.sks, 0);
    const rataRataSKS = totalMahasiswa > 0 ? totalSKS / totalMahasiswa : 0;

    // Matakuliah dengan pemilihan terbanyak
    const mostPopularMatakuliah = await this.prisma.pemilihanMatakuliah.groupBy({
      by: ['matakuliahId'],
      _count: {
        matakuliahId: true,
      },
      orderBy: {
        _count: {
          matakuliahId: 'desc',
        },
      },
      take: 1,
    });

    let mostPopularMatakuliahName = 'Tidak ada data';
    if (mostPopularMatakuliah.length > 0) {
      const matakuliah = await this.prisma.matakuliah.findUnique({
        where: { id: mostPopularMatakuliah[0].matakuliahId },
      });
      mostPopularMatakuliahName = matakuliah?.nama_matakuliah || 'Tidak diketahui';
    }


    return {
      status: 'success',
      message: 'Statistik dashboard berhasil diambil',
      data: {
        totals: {
          mahasiswa: totalMahasiswa,
          dosen: totalDosen,
          matakuliah: totalMatakuliah,
          pemilihan: totalPemilihan,
        },
        averages: {
          sks_per_mahasiswa: parseFloat(rataRataSKS.toFixed(2)),
        },
        popular: {
          matakuliah_terpopuler: mostPopularMatakuliahName,
          total_pemilih: mostPopularMatakuliah[0]?._count.matakuliahId || 0,
        },
        semester_aktif: {
          semester: params.semester,
          tahun_ajaran: params.tahun_ajaran,
        },
      },
    };
  }

  // 3. Detail analisis per matakuliah (Bonus)
  async getMatakuliahDetail(id_matakuliah: number) {
    const matakuliah = await this.prisma.matakuliah.findUnique({
      where: { id: id_matakuliah },
      include: {
        dosen: {
          select: {
            nama_dosen: true,
            nidn: true,
          },
        },
        penjadwalan: {
          where: {
            semester: 1,
            tahun_ajaran: '2024/2025',
          },
        },
        _count: {
          select: {
            pemilihan: true,
          },
        },
      },
    });

    if (!matakuliah) {
      throw new NotFoundException(`Matakuliah dengan ID ${id_matakuliah} tidak ditemukan`);
    }

    // Ambil data mahasiswa yang mengambil matakuliah ini
    const pemilihan = await this.prisma.pemilihanMatakuliah.findMany({
      where: { matakuliahId: id_matakuliah },
      include: {
        mahasiswa: {
          select: {
            nim: true,
            nama_mahasiswa: true,
            jurusan: true,
          },
        },
      },
    });

    return {
      status: 'success',
      message: 'Detail matakuliah berhasil diambil',
      data: {
        matakuliah: {
          id: matakuliah.id,
          nama_matakuliah: matakuliah.nama_matakuliah,
          sks: matakuliah.sks,
          dosen: matakuliah.dosen,
          total_pemilih: matakuliah._count.pemilihan,
        },
        jadwal: matakuliah.penjadwalan,
        mahasiswa: pemilihan.map(p => ({
          nim: p.mahasiswa.nim,
          nama_mahasiswa: p.mahasiswa.nama_mahasiswa,
          jurusan: p.mahasiswa.jurusan,
        })),
      },
    };
  }
}