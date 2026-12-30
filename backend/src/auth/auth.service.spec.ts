import { describe, expect, it, vi, beforeEach } from 'vitest';
import bcrypt from 'bcrypt';
import { UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service.js';

const passwordHash = bcrypt.hashSync('correct-password', 4);

function createService() {
  const prisma = {
    adminUser: {
      findUnique: vi.fn(),
    },
  };
  const jwt = {
    signAsync: vi.fn().mockResolvedValue('signed-token'),
  };
  const service = new AuthService(prisma as never, jwt as never);
  return { service, prisma, jwt };
}

describe('AuthService', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('returns a token and the admin user with valid credentials', async () => {
    const { service, prisma, jwt } = createService();
    prisma.adminUser.findUnique.mockResolvedValue({
      id: 'admin-1',
      email: 'admin@georginaatelier.com',
      name: 'Georgina',
      passwordHash,
    });

    const result = await service.login('ADMIN@georginaatelier.com', 'correct-password');

    expect(prisma.adminUser.findUnique).toHaveBeenCalledWith({
      where: { email: 'admin@georginaatelier.com' },
    });
    expect(jwt.signAsync).toHaveBeenCalledWith({
      sub: 'admin-1',
      email: 'admin@georginaatelier.com',
      name: 'Georgina',
    });
    expect(result).toEqual({
      accessToken: 'signed-token',
      user: { id: 'admin-1', email: 'admin@georginaatelier.com', name: 'Georgina' },
    });
  });

  it('rejects a wrong password', async () => {
    const { service, prisma } = createService();
    prisma.adminUser.findUnique.mockResolvedValue({
      id: 'admin-1',
      email: 'admin@georginaatelier.com',
      name: 'Georgina',
      passwordHash,
    });

    await expect(service.login('admin@georginaatelier.com', 'wrong')).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it('still runs the password comparison for an unknown email', async () => {
    const { service, prisma } = createService();
    prisma.adminUser.findUnique.mockResolvedValue(null);
    const compareSpy = vi.spyOn(bcrypt, 'compare').mockResolvedValue(false as never);

    await expect(service.login('nobody@example.com', 'wrong')).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
    expect(compareSpy).toHaveBeenCalledWith('wrong', expect.stringMatching(/^\$2b\$12\$/));
  });
});
