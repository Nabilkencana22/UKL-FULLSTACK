import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMatakuliahDto } from './dto/create-matakuliah.dto';
import { UpdateMatakuliahDto } from './dto/update-matakuliah.dto';

@Injectable()
export class MatakuliahService {
  constructor(private prisma: PrismaService) { }

  // a. Menambah Matakuliah
  async create(createMatakuliahDto: CreateMatakuliahDto) {
    // Cek apakah id_matakuliah sudah ada
    const existingMatakuliah = await this.prisma.matakuliah.findUnique({
      where: { id_matakuliah: createMatakuliahDto.id_matakuliah },
    });

    if (existingMatakuliah) {
      throw new ConflictException(
        `Matakuliah dengan ID ${createMatakuliahDto.id_matakuliah} sudah ada`
      );
    }

    // Cek apakah dosen ada
    const dosen = await this.prisma.dosen.findUnique({
      where: { id: createMatakuliahDto.id_dosen },
    });

    if (!dosen) {
      throw new NotFoundException(
        `Dosen dengan ID ${createMatakuliahDto.id_dosen} tidak ditemukan`
      );
    }

    // Cek validasi SKS (1-6)
    if (createMatakuliahDto.sks < 1 || createMatakuliahDto.sks > 6) {
      throw new BadRequestException('SKS harus antara 1 sampai 6');
    }

    // Buat matakuliah baru
    const matakuliah = await this.prisma.matakuliah.create({
      data: {
        id_matakuliah: createMatakuliahDto.id_matakuliah,
        nama_matakuliah: createMatakuliahDto.nama_matakuliah,
        id_dosen: createMatakuliahDto.id_dosen,
        sks: createMatakuliahDto.sks,
      },
      include: {
        dosen: {
          select: {
            nidn: true,
            nama_dosen: true,
          },
        },
      },
    });

    return {
      status: 'success',
      message: 'Matakuliah berhasil ditambahkan',
      data: {
        id_matakuliah: matakuliah.id_matakuliah,
        nama_matakuliah: matakuliah.nama_matakuliah,
        id_dosen: matakuliah.id_dosen,
        sks: matakuliah.sks,
      },
    };
  }

  // b. Mengambil Seluruh Data Matakuliah
  async findAll() {
    const matakuliahList = await this.prisma.matakuliah.findMany({
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        dosen: {
          select: {
            nama_dosen: true,
            nidn: true,
          },
        },
      },
    });

    // Format response
    const formattedData = matakuliahList.map(matakuliah => ({
      id_matakuliah: matakuliah.id_matakuliah,
      nama_matakuliah: matakuliah.nama_matakuliah,
      id_dosen: matakuliah.id_dosen,
      sks: matakuliah.sks,
      nama_dosen: matakuliah.dosen.nama_dosen, // Tambahan info dosen
    }));

    return {
      status: 'success',
      message: 'Data matakuliah berhasil diambil',
      data: formattedData,
    };
  }

  // c. Mengambil Satu Data Matakuliah
  async findOne(id_matakuliah: number) {
    const matakuliah = await this.prisma.matakuliah.findUnique({
      where: { id_matakuliah },
      include: {
        dosen: {
          select: {
            nama_dosen: true,
            nidn: true,
          },
        },
      },
    });

    if (!matakuliah) {
      throw new NotFoundException(
        `Matakuliah dengan ID ${id_matakuliah} tidak ditemukan`
      );
    }

    return {
      status: 'success',
      message: 'Data matakuliah berhasil diambil',
      data: {
        id_matakuliah: matakuliah.id_matakuliah,
        nama_matakuliah: matakuliah.nama_matakuliah,
        id_dosen: matakuliah.id_dosen,
        sks: matakuliah.sks,
        nama_dosen: matakuliah.dosen.nama_dosen,
      },
    };
  }

  // d. Mengubah Data Matakuliah
  async update(id_matakuliah: number, updateMatakuliahDto: UpdateMatakuliahDto) {
    // Cek apakah matakuliah ada
    const matakuliah = await this.prisma.matakuliah.findUnique({
      where: { id_matakuliah },
    });

    if (!matakuliah) {
      throw new NotFoundException(
        `Matakuliah dengan ID ${id_matakuliah} tidak ditemukan`
      );
    }

    // Jika ada id_dosen, cek apakah dosen ada
    if (updateMatakuliahDto.id_dosen) {
      const dosen = await this.prisma.dosen.findUnique({
        where: { id: updateMatakuliahDto.id_dosen },
      });

      if (!dosen) {
        throw new NotFoundException(
          `Dosen dengan ID ${updateMatakuliahDto.id_dosen} tidak ditemukan`
        );
      }
    }

    // Cek validasi SKS jika ada
    if (updateMatakuliahDto.sks && (updateMatakuliahDto.sks < 1 || updateMatakuliahDto.sks > 6)) {
      throw new BadRequestException('SKS harus antara 1 sampai 6');
    }

    // Update data matakuliah
    const updatedMatakuliah = await this.prisma.matakuliah.update({
      where: { id_matakuliah },
      data: {
        nama_matakuliah: updateMatakuliahDto.nama_matakuliah,
        id_dosen: updateMatakuliahDto.id_dosen,
        sks: updateMatakuliahDto.sks,
      },
    });

    return {
      status: 'success',
      message: 'Data matakuliah berhasil diupdate',
      data: {
        id_matakuliah: updatedMatakuliah.id_matakuliah,
        nama_matakuliah: updatedMatakuliah.nama_matakuliah,
        id_dosen: updatedMatakuliah.id_dosen,
        sks: updatedMatakuliah.sks,
      },
    };
  }

  // e. Menghapus Data Matakuliah
  async remove(id_matakuliah: number) {
    // Cek apakah matakuliah ada
    const matakuliah = await this.prisma.matakuliah.findUnique({
      where: { id_matakuliah },
    });

    if (!matakuliah) {
      throw new NotFoundException(
        `Matakuliah dengan ID ${id_matakuliah} tidak ditemukan`
      );
    }

    // Hapus matakuliah
    await this.prisma.matakuliah.delete({
      where: { id_matakuliah },
    });

    return {
      status: 'success',
      message: 'Matakuliah berhasil dihapus',
    };
  }
}