import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { PaginatedResult } from '../interfaces/paginated-result.interface';

@Injectable()
export class PaginationHelper {
  /**
   * @param model Prisma model (e.g., this.prisma.product atau this.prisma.user)
   * @param args Prisma findMany arguments (where, include, orderBy, etc.)
   * @param options Page dan Limit
   */
  async paginate<T>(
    model: any,
    args: any = { where: {} },
    options: { page: number; limit: number },
  ): Promise<PaginatedResult<T>> {
    const page = Number(options.page) || 1;
    const limit = Number(options.limit) || 10;
    const skip = (page - 1) * limit;

    try {
      const [data, total] = await Promise.all([
        model.findMany({
          ...args,
          skip,
          take: limit,
        }),
        model.count({ where: args.where }),
      ]);

      const lastPage = Math.ceil(total / limit);

      return {
        data,
        meta: {
          total,
          page,
          lastPage,
          limit,
        },
      };
    } catch (error) {
      throw new InternalServerErrorException('Error during pagination');
    }
  }
}
