import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class AuthMiddleware implements NestMiddleware {
    use(req: Request, res: Response, next: NextFunction) {
        // 🔥 MODE DEVELOPMENT: No auth required
        const isDevelopment = process.env.NODE_ENV === 'development';
        const allowNoAuth = process.env.ALLOW_NO_AUTH === 'true';

        if (isDevelopment && allowNoAuth) {
            console.log(`🔥 DEVELOPMENT MODE: No auth required for ${req.method} ${req.path}`);

            // Set dummy user berdasarkan endpoint
            const path = req.path;

            if (path.includes('/api/dosen') ||
                path.includes('/api/matakuliah') ||
                path.includes('/api/penjadwalan') ||
                path.includes('/api/analisis')) {
                // Set sebagai admin
                req['user'] = {
                    id: 1,
                    username: 'admin_dev',
                    role: 'admin'
                };
                console.log('   → Set as ADMIN');
            }
            else if (path.includes('/api/mahasiswa/pilih') ||
                path.includes('/api/mahasiswa/jadwal')) {
                // Set sebagai mahasiswa
                req['user'] = {
                    id: 2,
                    username: 'mahasiswa_dev',
                    role: 'mahasiswa',
                    mahasiswa_id: 1
                };
                console.log('   → Set as MAHASISWA');
            }
            else if (path.includes('/api/mahasiswa') && req.method === 'GET') {
                // Untuk GET mahasiswa, tetap butuh admin
                req['user'] = {
                    id: 1,
                    username: 'admin_dev',
                    role: 'admin'
                };
                console.log('   → Set as ADMIN (GET mahasiswa)');
            }
            else {
                // Default ke admin
                req['user'] = {
                    id: 1,
                    username: 'admin_dev',
                    role: 'admin'
                };
                console.log('   → Set as ADMIN (default)');
            }

            return next();
        }

        // 🔒 PRODUCTION MODE: Normal auth required
        // ... (kode auth middleware asli di sini)
        const authHeader = req.headers.authorization;

        if (!authHeader) {
            // Endpoint public (tidak butuh token)
            const publicEndpoints = [
                '/api/auth/login',
                '/api/test/',
                '/api/health',
            ];

            const isPublicEndpoint = publicEndpoints.some(endpoint =>
                req.path.startsWith(endpoint)
            );

            if (isPublicEndpoint) {
                return next();
            }

            return res.status(401).json({
                status: 'error',
                message: 'Token tidak ditemukan',
                error: 'Unauthorized',
                statusCode: 401
            });
        }

        // ... (lanjutan kode auth middleware)
        try {
            const token = authHeader.split(' ')[1];
            // Verifikasi token...
            // ... kode asli ...
        } catch (error) {
            return res.status(401).json({
                status: 'error',
                message: 'Token tidak valid',
                error: 'Unauthorized',
                statusCode: 401
            });
        }
    }
}