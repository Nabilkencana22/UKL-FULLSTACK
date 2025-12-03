import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException  // Tambahkan ini
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMahasiswaDto } from './dto/create-mahasiswa.dto';
import { UpdateMahasiswaDto } from './dto/update-mahasiswa.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class MahasiswaService {
  constructor(private prisma: PrismaService) { }

  // Helper: Hash password
  private async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 10);
  }

  // a. Menambah Mahasiswa
  async create(createMahasiswaDto: CreateMahasiswaDto) {
    // Cek apakah NIM sudah ada
    const existingNim = await this.prisma.mahasiswa.findUnique({
      where: { nim: createMahasiswaDto.nim },
    });

    if (existingNim) {
      throw new ConflictException(`Mahasiswa dengan NIM ${createMahasiswaDto.nim} sudah ada`);
    }

    // Cek apakah username sudah ada
    const existingUsername = await this.prisma.user.findUnique({
      where: { username: createMahasiswaDto.username },
    });

    if (existingUsername) {
      throw new ConflictException(`Username ${createMahasiswaDto.username} sudah digunakan`);
    }

    // Hash password
    const hashedPassword = await this.hashPassword(createMahasiswaDto.password);

    // Buat user dan mahasiswa dalam transaction
    const result = await this.prisma.$transaction(async (prisma) => {
      // 1. Buat user untuk login
      const user = await prisma.user.create({
        data: {
          username: createMahasiswaDto.username,
          password: hashedPassword,
          role: 'mahasiswa',
        },
      });

      // 2. Buat data mahasiswa
      const mahasiswa = await prisma.mahasiswa.create({
        data: {
          nim: createMahasiswaDto.nim,
          nama_mahasiswa: createMahasiswaDto.nama_mahasiswa,
          jenis_kelamin: createMahasiswaDto.jenis_kelamin,
          jurusan: createMahasiswaDto.jurusan,
          userId: user.id,
        },
      });

      return { user, mahasiswa };
    });

    return {
      status: 'success',
      message: 'Mahasiswa berhasil ditambahkan',
      data: {
        nim: result.mahasiswa.nim,
        nama_mahasiswa: result.mahasiswa.nama_mahasiswa,
        jenis_kelamin: result.mahasiswa.jenis_kelamin,
        jurusan: result.mahasiswa.jurusan,
        username: result.user.username,
      },
    };
  }

  // b. Mengubah Data Mahasiswa
  async update(nim: string, updateMahasiswaDto: UpdateMahasiswaDto) {
    // Cek apakah mahasiswa ada
    const mahasiswa = await this.prisma.mahasiswa.findUnique({
      where: { nim },
      include: { user: true },
    });

    if (!mahasiswa) {
      throw new NotFoundException(`Mahasiswa dengan NIM ${nim} tidak ditemukan`);
    }

    // Prepare update data
    const updateData: any = {
      nama_mahasiswa: updateMahasiswaDto.nama_mahasiswa,
      jenis_kelamin: updateMahasiswaDto.jenis_kelamin,
      jurusan: updateMahasiswaDto.jurusan,
    };

    // Jika ada update password
    if (updateMahasiswaDto.password) {
      const hashedPassword = await this.hashPassword(updateMahasiswaDto.password);
      await this.prisma.user.update({
        where: { id: mahasiswa.userId },
        data: { password: hashedPassword },
      });
    }

    // Update data mahasiswa
    const updatedMahasiswa = await this.prisma.mahasiswa.update({
      where: { nim },
      data: updateData,
      include: { user: true },
    });

    return {
      status: 'success',
      message: 'Data mahasiswa berhasil diupdate',
      data: {
        nim: updatedMahasiswa.nim,
        nama_mahasiswa: updatedMahasiswa.nama_mahasiswa,
        jenis_kelamin: updatedMahasiswa.jenis_kelamin,
        jurusan: updatedMahasiswa.jurusan,
        username: updatedMahasiswa.user.username,
      },
    };
  }

  // c. Mengambil Seluruh Data Mahasiswa
  async findAll() {
    const mahasiswaList = await this.prisma.mahasiswa.findMany({
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        user: {
          select: {
            username: true,
          },
        },
      },
    });

    // Format response
    const formattedData = mahasiswaList.map(mahasiswa => ({
      nim: mahasiswa.nim,
      nama_mahasiswa: mahasiswa.nama_mahasiswa,
      jenis_kelamin: mahasiswa.jenis_kelamin,
      jurusan: mahasiswa.jurusan,
      username: mahasiswa.user.username,
    }));

    return {
      status: 'success',
      message: 'Data mahasiswa berhasil diambil',
      data: formattedData,
    };
  }

  // d. Mengambil Satu Data Mahasiswa
  async findOne(nim: string) {
    const mahasiswa = await this.prisma.mahasiswa.findUnique({
      where: { nim },
      include: {
        user: {
          select: {
            username: true,
          },
        },
      },
    });

    if (!mahasiswa) {
      throw new NotFoundException(`Mahasiswa dengan NIM ${nim} tidak ditemukan`);
    }

    return {
      status: 'success',
      message: 'Data mahasiswa berhasil diambil',
      data: {
        nim: mahasiswa.nim,
        nama_mahasiswa: mahasiswa.nama_mahasiswa,
        jenis_kelamin: mahasiswa.jenis_kelamin,
        jurusan: mahasiswa.jurusan,
        username: mahasiswa.user.username,
      },
    };
  }

  // e. Menghapus Data Mahasiswa
  async remove(nim: string) {
    // Cek apakah mahasiswa ada
    const mahasiswa = await this.prisma.mahasiswa.findUnique({
      where: { nim },
    });

    if (!mahasiswa) {
      throw new NotFoundException(`Mahasiswa dengan NIM ${nim} tidak ditemukan`);
    }

    // Hapus dalam transaction (user dan mahasiswa)
    await this.prisma.$transaction(async (prisma) => {
      // 1. Hapus mahasiswa
      await prisma.mahasiswa.delete({
        where: { nim },
      });

      // 2. Hapus user
      await prisma.user.delete({
        where: { id: mahasiswa.userId },
      });
    });

    return {
      status: 'success',
      message: 'Mahasiswa berhasil dihapus',
    };
  }

  // ... di MahasiswaService, tambahkan method:

  // f. Admin: Mengambil semua data mahasiswa lengkap (untuk admin)
  async findAllForAdmin() {
    const mahasiswaList = await this.prisma.mahasiswa.findMany({
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        user: {
          select: {
            username: true,
            role: true,
            createdAt: true,
          },
        },
        // Nama field sesuai schema: pemilihan (bukan pemilihanMatakuliah)
        pemilihan: {
          include: {
            matakuliah: {
              select: {
                nama_matakuliah: true,
                sks: true,
              },
            },
          },
        },
      },
    });

    // Format response
    const formattedData = mahasiswaList.map(mahasiswa => ({
      id: mahasiswa.id,
      nim: mahasiswa.nim,
      nama_mahasiswa: mahasiswa.nama_mahasiswa,
      jenis_kelamin: mahasiswa.jenis_kelamin,
      jurusan: mahasiswa.jurusan,
      username: mahasiswa.user.username,
      role: mahasiswa.user.role,
      total_matakuliah_dipilih: mahasiswa.pemilihan.length,
      total_sks: mahasiswa.pemilihan.reduce(
        (total, p) => total + p.matakuliah.sks,
        0
      ),
      matakuliah_dipilih: mahasiswa.pemilihan.map(p => ({
        id: p.matakuliahId,
        nama: p.matakuliah.nama_matakuliah,
        sks: p.matakuliah.sks,
      })),
    }));

    return {
      status: 'success',
      message: 'Data mahasiswa berhasil diambil (admin view)',
      data: formattedData,
    };
  }

  // g. Mahasiswa: Mengambil data diri sendiri (hanya data sendiri)
  async getProfile(userId: number) {
    const mahasiswa = await this.prisma.mahasiswa.findFirst({
      where: { userId },
      include: {
        user: {
          select: {
            username: true,
            role: true,
            createdAt: true,
          },
        },
      },
    });

    if (!mahasiswa) {
      throw new NotFoundException('Data mahasiswa tidak ditemukan');
    }

    return {
      status: 'success',
      message: 'Profile mahasiswa berhasil diambil',
      data: {
        id: mahasiswa.id,
        nim: mahasiswa.nim,
        nama_mahasiswa: mahasiswa.nama_mahasiswa,
        jenis_kelamin: mahasiswa.jenis_kelamin,
        jurusan: mahasiswa.jurusan,
        username: mahasiswa.user.username,
        role: mahasiswa.user.role,
      },
    };
  }
}