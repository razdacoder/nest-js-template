import { applyDecorators } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

interface ApiEndpointOptions {
  /** At least one OpenAPI tag grouping this route (e.g. the resource name). */
  tags: [string, ...string[]];
  /** Short label shown in the Scalar/Swagger sidebar (e.g. "Create user"). */
  summary: string;
  /** Longer explanation shown on the operation's detail page. */
  description: string;
}

/**
 * Documents a route with its OpenAPI tags, summary and description. All three
 * are required (enforced by the type signature and by the
 * `local/require-api-endpoint` eslint rule) so every endpoint shows up
 * properly grouped and labeled in the Scalar docs.
 */
export const ApiEndpoint = ({
  tags,
  summary,
  description,
}: ApiEndpointOptions) =>
  applyDecorators(ApiTags(...tags), ApiOperation({ summary, description }));
