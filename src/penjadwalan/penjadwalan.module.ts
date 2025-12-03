import { Module } from '@nestjs/common';
import { PenjadwalanService } from './penjadwalan.service';
import { PenjadwalanController } from './penjadwalan.controller';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  controllers: [PenjadwalanController],
  providers: [PenjadwalanService, PrismaService],
})
export class PenjadwalanModule { }