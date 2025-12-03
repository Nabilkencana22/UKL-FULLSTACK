import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  ParseIntPipe,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { MatakuliahService } from './matakuliah.service';
import { CreateMatakuliahDto } from './dto/create-matakuliah.dto';
import { UpdateMatakuliahDto } from './dto/update-matakuliah.dto';
import { AdminGuard } from '../middleware/admin.guard';

@Controller('matakuliah')
export class MatakuliahController {
  constructor(private readonly matakuliahService: MatakuliahService) { }

  // ========== ENDPOINT ADMIN ONLY ==========

  // a. Admin: Menambah Matakuliah - POST /api/matakuliah
  @Post()
  @UseGuards(AdminGuard)
  @UsePipes(new ValidationPipe())
  create(@Body() createMatakuliahDto: CreateMatakuliahDto) {
    return this.matakuliahService.create(createMatakuliahDto);
  }

  // b. Admin: Mengubah Matakuliah - PUT /api/matakuliah/:id
  @Put(':id')
  @UseGuards(AdminGuard)
  @UsePipes(new ValidationPipe())
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateMatakuliahDto: UpdateMatakuliahDto,
  ) {
    return this.matakuliahService.update(id, updateMatakuliahDto);
  }

  // c. Admin: Menghapus Matakuliah - DELETE /api/matakuliah/:id
  @Delete(':id')
  @UseGuards(AdminGuard)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.matakuliahService.remove(id);
  }

  // ========== ENDPOINT ALL AUTHENTICATED USERS ==========

  // d. Semua user: Mengambil Semua Matakuliah - GET /api/matakuliah
  @Get()
  findAll() {
    return this.matakuliahService.findAll();
  }

  // e. Semua user: Mengambil Satu Matakuliah - GET /api/matakuliah/:id
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.matakuliahService.findOne(id);
  }

  // f. Semua user: Matakuliah yang tersedia untuk dipilih (dengan jadwal) - GET /api/matakuliah/available
  @Get('available')
  async findAvailable() {
    // Untuk semester aktif (contoh: semester 1 2024/2025)
    const semesterAktif = 1;
    const tahunAjaranAktif = '2024/2025';

    const matakuliahList = await this.matakuliahService.findAll();

    // Filter matakuliah yang sudah ada jadwal di semester aktif
    // (Kita akan filter di frontend atau buat service method khusus)

    return {
      status: 'success',
      message: 'Matakuliah tersedia untuk dipilih',
      data: matakuliahList.data, // Mengambil data dari response findAll
    };
  }
}