import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  UsePipes,
  ValidationPipe,
  Req,
} from '@nestjs/common';
import { MahasiswaService } from './mahasiswa.service';
import { CreateMahasiswaDto } from './dto/create-mahasiswa.dto';
import { UpdateMahasiswaDto } from './dto/update-mahasiswa.dto';
import { AdminGuard } from '../middleware/admin.guard';
import { MahasiswaGuard } from '../middleware/mahasiswa.guard';
import { Request } from 'express';
import { AuthGuard } from '@nestjs/passport';

interface RequestWithUser extends Request {
  user: {
    id: number;
    username: string;
    role: string;
  };
}

@Controller('mahasiswa')
export class MahasiswaController {
  constructor(private readonly mahasiswaService: MahasiswaService) { }

  // ========== ENDPOINT ADMIN ONLY ==========

  // a. Admin: Menambah Mahasiswa - POST /api/mahasiswa
  @Post()
  @UseGuards(AdminGuard)
  @UsePipes(new ValidationPipe())
  create(@Body() createMahasiswaDto: CreateMahasiswaDto) {
    return this.mahasiswaService.create(createMahasiswaDto);
  }

  // b. Admin: Mengubah Data Mahasiswa - PUT /api/mahasiswa/:nim
  @Put(':nim')
  @UseGuards(AdminGuard)
  @UsePipes(new ValidationPipe())
  update(
    @Param('nim') nim: string,
    @Body() updateMahasiswaDto: UpdateMahasiswaDto,
  ) {
    return this.mahasiswaService.update(nim, updateMahasiswaDto);
  }

  // c. Admin: Mengambil Semua Data Mahasiswa - GET /api/mahasiswa/admin
  @Get('admin')
  @UseGuards(AdminGuard)
  findAllForAdmin() {
    return this.mahasiswaService.findAllForAdmin();
  }

  // d. Admin: Mengambil Satu Data Mahasiswa - GET /api/mahasiswa/admin/:nim
  @Get('admin/:nim')
  @UseGuards(AdminGuard)
  findOneForAdmin(@Param('nim') nim: string) {
    return this.mahasiswaService.findOne(nim);
  }

  // e. Admin: Menghapus Data Mahasiswa - DELETE /api/mahasiswa/:nim
  @Delete(':nim')
  @UseGuards(AuthGuard('jwt'))
  remove(@Param('nim') nim: string) {
    return this.mahasiswaService.remove(nim);
  }

  // ========== ENDPOINT MAHASISWA ONLY ==========

  // f. Mahasiswa: Melihat profile sendiri - GET /api/mahasiswa/profile
  @Get('profile')
  @UseGuards(AuthGuard('jwt'))
  getProfile(@Req() req: RequestWithUser) {
    return this.mahasiswaService.getProfile(req.user.id);
  }

  // g. Mahasiswa: Mengambil data diri sendiri - GET /api/mahasiswa/me
  @Get('me')
  @UseGuards(AuthGuard('jwt'))
  findMe(@Req() req: RequestWithUser) {
    // Redirect ke endpoint profile
    return this.mahasiswaService.getProfile(req.user.id);
  }
}