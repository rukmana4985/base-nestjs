import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  HttpStatus,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface Response<T> {
  statusCode: number;
  message: string;
  data: T;
}

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<
  T,
  Response<T>
> {
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<Response<T>> {
    const response = context.switchToHttp().getResponse();
    const statusCode = response.statusCode;

    return next.handle().pipe(
      map((data) => ({
        statusCode: statusCode,
        // Kita bisa kustomisasi message berdasarkan status code
        message: data?.message || (statusCode >= 400 ? 'Error' : 'Success'),
        // Jika data berisi properti 'data' (dari controller), kita ambil itu,
        // jika tidak, kita ambil seluruh objek data-nya.
        data: data?.data !== undefined ? data.data : data,
      })),
    );
  }
}
