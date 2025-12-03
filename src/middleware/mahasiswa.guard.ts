import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Request } from 'express';

@Injectable()
export class MahasiswaGuard implements CanActivate {
    canActivate(context: ExecutionContext): boolean {
        const request = context.switchToHttp().getRequest<Request>();
        const user = request['user'];

        // 🔥 MODE DEVELOPMENT: Allow without checking role
        const isDevelopment = process.env.NODE_ENV === 'development';
        const allowNoAuth = process.env.ALLOW_NO_AUTH === 'true';

        if (isDevelopment && allowNoAuth) {
            console.log('🔥 DEVELOPMENT MODE: Bypassing MahasiswaGuard');
            return true; // Izinkan akses di development mode
        }

        // 🔒 PRODUCTION MODE: Normal check
        if (!user) {
            throw new ForbiddenException('Akses ditolak');
        }

        if (user.role !== 'mahasiswa') {
            throw new ForbiddenException('Hanya mahasiswa yang dapat mengakses endpoint ini');
        }

        return true;
    }
}