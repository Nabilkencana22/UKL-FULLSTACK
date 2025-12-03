import { Module } from '@nestjs/common';
import { PemilihanService } from './pemilihan.service';
import { PemilihanController } from './pemilihan.controller';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  controllers: [PemilihanController],
  providers: [PemilihanService, PrismaService],
})
export class PemilihanModule { }