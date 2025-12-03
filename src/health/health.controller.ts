import { Controller, Get } from '@nestjs/common';

@Controller('api/health')
export class HealthController {
    @Get()
    healthCheck() {
        return {
            status: 'healthy',
            service: 'Sistem Penjadwalan Perkuliahan API',
            mode: process.env.NODE_ENV || 'development',
            no_auth_mode: process.env.ALLOW_NO_AUTH === 'true',
            timestamp: new Date().toISOString(),
            message: 'API is running in NO AUTH development mode'
        };
    }
}