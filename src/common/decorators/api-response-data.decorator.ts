import { applyDecorators, Type } from '@nestjs/common';
import { ApiExtraModels, ApiResponse, getSchemaPath } from '@nestjs/swagger';

interface ApiResponseDataOptions {
  status?: number;
  description?: string;
  isArray?: boolean;
}

/**
 * Documents a route's response as the standard success envelope
 * ({ statusCode, message, success, data }) wrapping the given model,
 * since the real payload is wrapped at runtime by ResponseInterceptor.
 */
export const ApiResponseData = <TModel extends Type<unknown>>(
  model: TModel,
  { status = 200, description, isArray = false }: ApiResponseDataOptions = {},
) =>
  applyDecorators(
    ApiExtraModels(model),
    ApiResponse({
      status,
      description,
      schema: {
        properties: {
          statusCode: { type: 'number', example: status },
          message: { type: 'string' },
          success: { type: 'boolean', example: true },
          data: isArray
            ? { type: 'array', items: { $ref: getSchemaPath(model) } }
            : { $ref: getSchemaPath(model) },
        },
      },
    }),
  );
