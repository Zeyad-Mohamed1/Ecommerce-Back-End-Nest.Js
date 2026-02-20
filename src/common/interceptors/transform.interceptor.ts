import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { IApiResponse } from '../interfaces/api-response.interface';

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<T, IApiResponse<T>> {
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<IApiResponse<T>> {
    return next.handle().pipe(
      map((data) => {
        // If the service already returns a formatted response (has statusCode & message),
        // pass it through as-is to avoid double-wrapping
        if (data && typeof data === 'object' && 'statusCode' in data && 'message' in data) {
          return data;
        }

        const statusCode = context.switchToHttp().getResponse().statusCode;
        const response: IApiResponse<T> = {
          statusCode,
          message: 'Success',
          data,
        };

        if (Array.isArray(data)) {
          response.length = data.length;
        }

        return response;
      }),
    );
  }
}
