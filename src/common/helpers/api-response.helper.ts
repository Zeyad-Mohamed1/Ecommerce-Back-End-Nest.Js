import { IApiResponse } from '../interfaces/api-response.interface';

export function ApiResponse<T = any>(
  statusCode: number,
  message: string,
  data?: T,
): IApiResponse<T> {
  const response: IApiResponse<T> = { statusCode, message };
  if (data !== undefined) {
    response.data = data;
    if (Array.isArray(data)) {
      response.length = data.length;
    }
  }
  return response;
}
