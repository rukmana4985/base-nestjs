import {
  Injectable,
  UnauthorizedException,
  InternalServerErrorException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async login(email: string, pass: string) {
    try {
      const user = await this.usersService.findByEmail(email);

      if (!user) {
        throw new UnauthorizedException('Invalid credentials');
      }

      // Fix Error 1: Cek jika password null (user terdaftar via Google tanpa pass)
      if (!user.password) {
        throw new UnauthorizedException(
          'Please login using your social account',
        );
      }

      if (!user.isActive) {
        throw new UnauthorizedException('Account is disabled');
      }

      // Fix: TypeScript sekarang tenang karena user.password sudah dipastikan string
      const isMatch = await bcrypt.compare(pass, user.password);
      if (!isMatch) {
        throw new UnauthorizedException('Invalid credentials');
      }

      // 4. Buat JWT Payload
      // Fix Error 2 & 3: Gunakan Optional Chaining (?.) atau pastikan include di service
      const payload = {
        sub: user.id,
        email: user.email,
        roleId: user.roleId,
        role: user.role?.slug || 'user', // Fallback jika slug tidak ada
      };

      return {
        access_token: await this.jwtService.signAsync(payload),
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role?.slug || 'user',
        },
      };
    } catch (error) {
      if (error instanceof UnauthorizedException) throw error;
      throw new InternalServerErrorException('Authentication process failed');
    }
  }
}
