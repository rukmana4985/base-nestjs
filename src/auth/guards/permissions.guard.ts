import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMISSION_KEY } from '../decorators/permissions.decorator';
import { UsersService } from 'src/users/users.service';
import { CacheHelper } from 'src/common/helpers/cache.helper';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private usersService: UsersService,
    private cacheHelper: CacheHelper,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
      PERMISSION_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredPermissions || requiredPermissions.length === 0) {
      return true;
    }

    const { user } = context.switchToHttp().getRequest();
    if (!user || !user.roleId) {
      throw new ForbiddenException('User role not identified');
    }

    // Bypass jika role adalah SUPERADMIN
    if (user.role === 'superadmin') return true;

    const cacheKey = `user:permissions:role:${user.roleId}`;
    const userPermissions = await this.cacheHelper.getOrSet(
      cacheKey,
      () => this.usersService.getPermissionsByRole(user.roleId),
      3600,
    );

    const hasPermission = requiredPermissions.some((permission) =>
      userPermissions.includes(permission),
    );

    if (!hasPermission) {
      throw new ForbiddenException(
        'You do not have permission to access this resource',
      );
    }

    // WAJIB ADA: Mengizinkan request berlanjut jika permission cocok
    return true;
  }
}
