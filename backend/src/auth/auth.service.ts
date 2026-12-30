import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service.js';
import type { AuthUser } from '../common/types/auth-user.js';

const DUMMY_HASH = '$2b$12$7AYRtBsD4IYgcm8XezkkoudQV2uH8XBlmAK7.KPpTmivwTV5YJP3.';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async login(email: string, password: string) {
    const admin = await this.prisma.adminUser.findUnique({
      where: { email: email.toLowerCase().trim() },
    });

    const passwordMatches = await bcrypt.compare(
      password,
      admin?.passwordHash ?? DUMMY_HASH,
    );

    if (!admin || !passwordMatches) {
      throw new UnauthorizedException('Correo o contraseña incorrectos');
    }

    const user: AuthUser = {
      id: admin.id,
      email: admin.email,
      name: admin.name,
    };

    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      email: user.email,
      name: user.name,
    });

    return { accessToken, user };
  }

  async me(userId: string) {
    const admin = await this.prisma.adminUser.findUnique({
      where: { id: userId },
      select: { id: true, email: true, name: true },
    });

    if (!admin) {
      throw new UnauthorizedException('La sesión ya no es válida');
    }

    return admin;
  }
}
