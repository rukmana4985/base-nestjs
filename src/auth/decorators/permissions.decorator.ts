import { SetMetadata } from '@nestjs/common';

// Key unik untuk identitas metadata
export const PERMISSION_KEY = 'permissions';

/**
 * Decorator untuk mengecek hak akses dinamis
 * Contoh penggunaan:
 * @CheckPermission('product.create')
 * @CheckPermission('product.update', 'product.delete')
 */
export const CheckPermission = (...permissions: string[]) =>
  SetMetadata(PERMISSION_KEY, permissions);
