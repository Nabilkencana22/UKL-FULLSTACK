import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import * as jwt from 'jsonwebtoken';
import { LoginDto } from './dto/login.dto';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService, private jwtStrategy: JwtService) { }

  async login(loginDto: LoginDto) {
    // Cek apakah user ada
    const user = await this.prisma.user.findUnique({
      where: { username: loginDto.username },
    });

    // Jika user tidak ada, buat otomatis (UNTUK DEVELOPMENT)
    if (!user && process.env.NODE_ENV === 'development') {
      console.log(`🔥 DEVELOPMENT: Creating user ${loginDto.username} automatically`);

      // Default password
      const defaultPassword = 'password123';
      const hashedPassword = await bcrypt.hash(defaultPassword, 10);

      // Tentukan role berdasarkan username
      let role = 'mahasiswa';
      if (loginDto.username === 'admin') {
        role = 'admin';
      }

      // Buat user baru
      const newUser = await this.prisma.user.create({
        data: {
          username: loginDto.username,
          password: hashedPassword,
          role: role,
        },
      });

      // Jika role mahasiswa, buat juga data mahasiswa
      if (role === 'mahasiswa') {
        await this.prisma.mahasiswa.create({
          data: {
            nim: `2024${Math.floor(Math.random() * 10000)}`,
            nama_mahasiswa: loginDto.username.toUpperCase(),
            jenis_kelamin: 'L',
            jurusan: 'Teknik Informatika',
            userId: newUser.id,
          },
        });
      }

      // Generate token untuk user baru
      const token = this.jwtStrategy.sign(
        { id: newUser.id, username: newUser.username, role: newUser.role },
      );

      return {
        status: 'success',
        message: `User ${loginDto.username} created automatically (DEV MODE)`,
        data: {
          token,
          role: newUser.role,
          note: `Password: ${defaultPassword}`
        },
      };
    }

    // Jika user tidak ada di production
    if (!user) {
      throw new UnauthorizedException('Username atau password salah');
    }

    // Bandingkan password
    let isPasswordValid = await bcrypt.compare(loginDto.password, user.password);

    // Di development mode, terima password default
    if (!isPasswordValid && process.env.NODE_ENV === 'development') {
      const defaultPasswords = ['password123', 'admin123', 'mahasiswa123', '123456'];

      for (const defaultPass of defaultPasswords) {
        const isDefaultValid = await bcrypt.compare(defaultPass, user.password);
        if (isDefaultValid) {
          console.log(`🔥 DEVELOPMENT: Accepted default password for ${loginDto.username}`);
          isPasswordValid = true;
          break;
        }
      }
    }

    if (!isPasswordValid) {
      throw new UnauthorizedException('Username atau password salah');
    }

    // Generate JWT token
    const token = this.jwtStrategy.sign(
      { id: user.id, username: user.username, role: user.role }
    );

    return {
      status: 'success',
      message: 'Login berhasil',
      data: {
        token,
        role: user.role,
        user
      },
    };
  }

  // Helper: Untuk membuat user default saat startup
  async createDefaultUsers() {
    console.log('🔧 Creating default users...');

    const defaultUsers = [
      {
        username: 'admin',
        password: 'admin123',
        role: 'admin',
      },
      {
        username: 'mahasiswa1',
        password: 'mahasiswa123',
        role: 'mahasiswa',
        mahasiswa: {
          nim: '20240001',
          nama_mahasiswa: 'MAHASISWA SATU',
          jenis_kelamin: 'L',
          jurusan: 'Teknik Informatika',
        }
      },
      {
        username: 'mahasiswa2',
        password: 'mahasiswa123',
        role: 'mahasiswa',
        mahasiswa: {
          nim: '20240002',
          nama_mahasiswa: 'MAHASISWA DUA',
          jenis_kelamin: 'P',
          jurusan: 'Sistem Informasi',
        }
      }
    ];

    for (const userData of defaultUsers) {
      const existingUser = await this.prisma.user.findUnique({
        where: { username: userData.username },
      });

      if (!existingUser) {
        const hashedPassword = await bcrypt.hash(userData.password, 10);

        if (userData.role === 'admin') {
          await this.prisma.user.create({
            data: {
              username: userData.username,
              password: hashedPassword,
              role: userData.role,
            },
          });
          console.log(`✅ Created admin user: ${userData.username} / ${userData.password}`);
        } else {
          // Buat user dan mahasiswa dalam transaction
          await this.prisma.$transaction(async (prisma) => {
            const user = await prisma.user.create({
              data: {
                username: userData.username,
                password: hashedPassword,
                role: userData.role,
              },
            });

            const mahasiswaData = userData.mahasiswa;
            if (!mahasiswaData) {
              throw new Error(`Missing mahasiswa data for user ${userData.username}`);
            }

            await prisma.mahasiswa.create({
              data: {
                nim: mahasiswaData.nim,
                nama_mahasiswa: mahasiswaData.nama_mahasiswa,
                jenis_kelamin: mahasiswaData.jenis_kelamin,
                jurusan: mahasiswaData.jurusan,
                userId: user.id,
              },
            });
          });
          console.log(`✅ Created mahasiswa user: ${userData.username} / ${userData.password}`);
        }
      }
    }
  }
}