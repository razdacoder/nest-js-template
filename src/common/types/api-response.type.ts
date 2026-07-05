export interface ApiSuccessResponse<T> {
  statusCode: number;
  message: string;
  success: true;
  data: T;
}

export interface ApiErrorResponse {
  statusCode: number;
  message: string;
  success: false;
  data: null;
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;
