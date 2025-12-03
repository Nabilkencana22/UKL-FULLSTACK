import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateDosenDto } from './dto/create-dosen.dto';
import { UpdateDosenDto } from './dto/update-dosen.dto';

@Injectable()
export class DosenService {
  constructor(private prisma: PrismaService) { }

  // a. Menambah Dosen
  async create(createDosenDto: CreateDosenDto) {
    // Cek apakah NIDN sudah ada
    const existingDosen = await this.prisma.dosen.findUnique({
      where: { nidn: createDosenDto.nidn },
    });

    if (existingDosen) {
      throw new ConflictException(`Dosen dengan NIDN ${createDosenDto.nidn} sudah ada`);
    }

    // Buat dosen baru
    const dosen = await this.prisma.dosen.create({
      data: {
        nidn: createDosenDto.nidn,
        nama_dosen: createDosenDto.nama_dosen,
        jenis_kelamin: createDosenDto.jenis_kelamin,
        alamat: createDosenDto.alamat,
      },
    });

    return {
      status: 'success',
      message: 'Dosen berhasil ditambahkan',
      data: {
        nidn: dosen.nidn,
        nama_dosen: dosen.nama_dosen,
        jenis_kelamin: dosen.jenis_kelamin,
        alamat: dosen.alamat,
      },
    };
  }

  // b. Mengubah Data Dosen
  async update(nidn: number, updateDosenDto: UpdateDosenDto) {
    // Cek apakah dosen ada
    const dosen = await this.prisma.dosen.findUnique({
      where: { nidn },
    });

    if (!dosen) {
      throw new NotFoundException(`Dosen dengan NIDN ${nidn} tidak ditemukan`);
    }

    // Update data dosen
    const updatedDosen = await this.prisma.dosen.update({
      where: { nidn },
      data: {
        nama_dosen: updateDosenDto.nama_dosen,
        jenis_kelamin: updateDosenDto.jenis_kelamin,
        alamat: updateDosenDto.alamat,
      },
    });

    return {
      status: 'success',
      message: 'Data dosen berhasil diupdate',
      data: {
        nidn: updatedDosen.nidn,
        nama_dosen: updatedDosen.nama_dosen,
        jenis_kelamin: updatedDosen.jenis_kelamin,
        alamat: updatedDosen.alamat,
      },
    };
  }

  // c. Mengambil Seluruh Data Dosen
  async findAll() {
    const dosenList = await this.prisma.dosen.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Format response
    const formattedData = dosenList.map(dosen => ({
      nidn: dosen.nidn,
      nama_dosen: dosen.nama_dosen,
      jenis_kelamin: dosen.jenis_kelamin,
      alamat: dosen.alamat,
    }));

    return {
      status: 'success',
      message: 'Data dosen berhasil diambil',
      data: formattedData,
    };
  }

  // d. Menghapus Data Dosen
  async remove(nidn: number) {
    // Cek apakah dosen ada
    const dosen = await this.prisma.dosen.findUnique({
      where: { nidn },
    });

    if (!dosen) {
      throw new NotFoundException(`Dosen dengan NIDN ${nidn} tidak ditemukan`);
    }

    // Hapus dosen
    await this.prisma.dosen.delete({
      where: { nidn },
    });

    return {
      status: 'success',
      message: 'Dosen berhasil dihapus',
    };
  }
}