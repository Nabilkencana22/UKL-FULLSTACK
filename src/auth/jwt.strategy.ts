// src/auth/jwt.strategy.ts
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '../prisma/prisma.service';

type Payload = {
    id: number;
    username: string;
    role: string;

}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor(private prisma: PrismaService) {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: process.env.JWT_SECRET || 'rahasia-kampus',
        });
    }

    async validate(payload: Payload) {
        // Cari user berdasarkan ID dari payload
        return {
            id: payload.id,
            username: payload.username,
            role: payload.role,
        }
    }
}