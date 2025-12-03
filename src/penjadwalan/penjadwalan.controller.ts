import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  ParseIntPipe,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { PenjadwalanService } from './penjadwalan.service';
import { CreatePenjadwalanDto } from './dto/create-penjadwalan.dto';
import { UpdatePenjadwalanDto } from './dto/update-penjadwalan.dto';
import { AdminGuard } from '../middleware/admin.guard';

@Controller('penjadwalan')
export class PenjadwalanController {
  constructor(private readonly penjadwalanService: PenjadwalanService) { }

  // ========== ENDPOINT ADMIN ONLY ==========

  // a. Admin: Menambah Penjadwalan - POST /api/penjadwalan
  @Post()
  @UseGuards(AdminGuard)
  @UsePipes(new ValidationPipe())
  create(@Body() createPenjadwalanDto: CreatePenjadwalanDto) {
    return this.penjadwalanService.create(createPenjadwalanDto);
  }

  // b. Admin: Mengubah Penjadwalan - PUT /api/penjadwalan/:id
  @Put(':id')
  @UseGuards(AdminGuard)
  @UsePipes(new ValidationPipe())
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updatePenjadwalanDto: UpdatePenjadwalanDto,
  ) {
    return this.penjadwalanService.update(id, updatePenjadwalanDto);
  }

  // c. Admin: Menghapus Penjadwalan - DELETE /api/penjadwalan/:id
  @Delete(':id')
  @UseGuards(AdminGuard)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.penjadwalanService.remove(id);
  }

  // ========== ENDPOINT ALL AUTHENTICATED USERS ==========

  // d. Semua user: Mengambil Semua Penjadwalan - GET /api/penjadwalan
  @Get()
  findAll() {
    return this.penjadwalanService.findAll();
  }

  // e. Semua user: Filter by semester & tahun ajaran - GET /api/penjadwalan/filter
  @Get('filter')
  findBySemester(
    @Query('semester', ParseIntPipe) semester: number,
    @Query('tahun_ajaran') tahun_ajaran: string,
  ) {
    return this.penjadwalanService.findBySemester(semester, tahun_ajaran);
  }

  // f. Semua user: Mengambil Satu Penjadwalan - GET /api/penjadwalan/:id
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.penjadwalanService.findOne(id);
  }

  // g. Semua user: Jadwal untuk semester aktif - GET /api/penjadwalan/semester-aktif
  @Get('semester-aktif')
  getSemesterAktif() {
    // Semester aktif (bisa diambil dari config)
    const semesterAktif = 1;
    const tahunAjaranAktif = '2024/2025';

    return this.penjadwalanService.findBySemester(
      semesterAktif,
      tahunAjaranAktif
    );
  }
}