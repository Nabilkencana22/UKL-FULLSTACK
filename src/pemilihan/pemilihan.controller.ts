import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  UseGuards,
  Request,
  UsePipes,
  ValidationPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { PemilihanService } from './pemilihan.service';
import { PilihMatakuliahDto } from './dto/pilih-matakuliah.dto';
import { MahasiswaGuard } from '../middleware/mahasiswa.guard';
import { AuthGuard } from '@nestjs/passport';

interface RequestWithUser extends Request {
  user: {
    id: number;
    username: string;
    role: string;
  };
}

@Controller('mahasiswa')
@UseGuards(MahasiswaGuard) // PERBAIKAN: Hanya mahasiswa yang bisa akses
export class PemilihanController {
  constructor(private readonly pemilihanService: PemilihanService) { }

  // 1. Mahasiswa memilih matakuliah - POST /api/mahasiswa/pilih-matakuliah
  @Post('pilih-matakuliah')
  @UseGuards(AuthGuard('jwt'))
  @UsePipes(new ValidationPipe())
  async pilihMatakuliah(
    @Body() pilihMatakuliahDto: PilihMatakuliahDto,
    @Request() req,
  ) {
    return this.pemilihanService.pilihMatakuliah(
      pilihMatakuliahDto,
      req.user.id
    );
  }

  // 2. Mahasiswa melihat jadwal - GET /api/mahasiswa/jadwal
  @Get('jadwal')
  @UseGuards(AuthGuard('jwt'))
  async getJadwal(@Request() req) {
    console.log(req);
    return this.pemilihanService.getJadwalMahasiswa(req.user.id);
  }

  // 3. Hapus pilihan matakuliah - DELETE /api/mahasiswa/pilih-matakuliah
  @Delete('pilih-matakuliah')
  @HttpCode(HttpStatus.OK)
  async hapusPilihanMatakuliah(@Request() req) {
    return this.pemilihanService.hapusPilihanMatakuliah(req.user.id);
  }
}