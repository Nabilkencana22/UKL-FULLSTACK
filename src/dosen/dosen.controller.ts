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
import { DosenService } from './dosen.service';
import { CreateDosenDto } from './dto/create-dosen.dto';
import { UpdateDosenDto } from './dto/update-dosen.dto';
import { AdminGuard } from '../middleware/admin.guard';

@Controller('dosen')
export class DosenController {
  constructor(private readonly dosenService: DosenService) { }

  // ========== ENDPOINT ADMIN ONLY ==========

  // a. Admin: Menambah Dosen - POST /api/dosen
  @Post()
  @UseGuards(AdminGuard)
  @UsePipes(new ValidationPipe())
  create(@Body() createDosenDto: CreateDosenDto) {
    return this.dosenService.create(createDosenDto);
  }

  // b. Admin: Mengubah Data Dosen - PUT /api/dosen/:nidn
  @Put(':nidn')
  @UseGuards(AdminGuard)
  @UsePipes(new ValidationPipe())
  update(
    @Param('nidn', ParseIntPipe) nidn: number,
    @Body() updateDosenDto: UpdateDosenDto,
  ) {
    return this.dosenService.update(nidn, updateDosenDto);
  }

  // c. Admin: Menghapus Data Dosen - DELETE /api/dosen/:nidn
  @Delete(':nidn')
  @UseGuards(AdminGuard)
  remove(@Param('nidn', ParseIntPipe) nidn: number) {
    return this.dosenService.remove(nidn);
  }

  // ========== ENDPOINT ALL AUTHENTICATED USERS ==========

  // d. Semua user (admin & mahasiswa): Mengambil Seluruh Data Dosen - GET /api/dosen
  @Get()
  findAll() {
    return this.dosenService.findAll();
  }

  // e. Semua user: Mengambil Satu Data Dosen - GET /api/dosen/:nidn
  @Get(':nidn')
  findOne(@Param('nidn', ParseIntPipe) nidn: number) {
    // Untuk sementara, kita akan buat endpoint sederhana
    // Nanti bisa ditambahkan service method findOne
    return {
      status: 'success',
      message: 'Endpoint untuk melihat detail dosen',
      data: { nidn }
    };
  }
}