import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  UseGuards,
  UsePipes,
  ValidationPipe,
  ParseIntPipe,
  Query,
} from '@nestjs/common';
import { AnalisisService } from './analisis.service';
import { AnalisisRequestDto } from './dto/analisis-request.dto';
import { AdminGuard } from '../middleware/admin.guard';

@Controller('analisis')
@UseGuards(AdminGuard) // Hanya admin yang bisa akses
export class AnalisisController {
  constructor(private readonly analisisService: AnalisisService) { }

  // 1. Analisis: Matakuliah & Dosen Paling banyak Dipilih - POST /api/analisis/top-matakuliah-dosen
  @Post('top-matakuliah-dosen')
  @UsePipes(new ValidationPipe({ transform: true }))
  async getTopMatakuliahDosen(
    @Body() analisisRequestDto: AnalisisRequestDto,
  ) {
    return this.analisisService.getTopMatakuliahDosen(analisisRequestDto);
  }

  // 2. Dashboard Stats - GET /api/analisis/dashboard
  @Get('dashboard')
  async getDashboardStats() {
    return this.analisisService.getDashboardStats();
  }

  // 3. Detail Matakuliah - GET /api/analisis/matakuliah/:id
  @Get('matakuliah/:id')
  async getMatakuliahDetail(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.analisisService.getMatakuliahDetail(id);
  }

  // 4. Get Top Matakuliah (GET version) - GET /api/analisis/top-matakuliah
  @Get('top-matakuliah')
  async getTopMatakuliah(
    @Query('tahun_ajaran') tahun_ajaran?: string,
    @Query('semester') semester?: number,
    @Query('limit') limit?: number,
  ) {
    const dto: AnalisisRequestDto = {
      tahun_ajaran,
      semester: semester ? Number(semester) : undefined,
      limit: limit ? Number(limit) : undefined,
    };
    return this.analisisService.getTopMatakuliahDosen(dto);
  }
}