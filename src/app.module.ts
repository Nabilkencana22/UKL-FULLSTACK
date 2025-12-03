import { Module, MiddlewareConsumer, RequestMethod } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { DosenModule } from './dosen/dosen.module';
import { MatakuliahModule } from './matakuliah/matakuliah.module';
import { PrismaService } from './prisma/prisma.service';
import { AuthMiddleware } from './middleware/auth.middleware';
import { MahasiswaModule } from './mahasiswa/mahasiswa.module';
import { PenjadwalanModule } from './penjadwalan/penjadwalan.module';
import { PemilihanModule } from './pemilihan/pemilihan.module';
import { AnalisisModule } from './analisis/analisis.module';

@Module({
  imports: [
    AuthModule,
    DosenModule,
    MatakuliahModule,
    MahasiswaModule,
    PenjadwalanModule,
    PemilihanModule,
    AnalisisModule,
  ],
  providers: [PrismaService],
})
export class AppModule {
  
}