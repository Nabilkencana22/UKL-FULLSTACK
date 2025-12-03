import { Module } from '@nestjs/common';
import { MatakuliahService } from './matakuliah.service';
import { MatakuliahController } from './matakuliah.controller';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  controllers: [MatakuliahController],
  providers: [MatakuliahService, PrismaService],
})
export class MatakuliahModule { }