const ROUTE_DECORATORS = new Set([
  'Get',
  'Post',
  'Put',
  'Patch',
  'Delete',
  'Options',
  'Head',
  'All',
]);

function getDecoratorName(decorator) {
  const expression = decorator.expression;
  if (expression.type === 'CallExpression' && expression.callee.type === 'Identifier') {
    return expression.callee.name;
  }
  if (expression.type === 'Identifier') {
    return expression.name;
  }
  return undefined;
}

/**
 * Requires every controller route handler (@Get/@Post/etc.) to also be
 * decorated with @ApiEndpoint, so OpenAPI tags + description can't be
 * forgotten on a new endpoint.
 */
const requireApiEndpoint = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Require @ApiEndpoint on every route handler method',
    },
    schema: [],
    messages: {
      missing:
        'Route handlers must be decorated with @ApiEndpoint({ tags, description }) so the endpoint has OpenAPI tags and a description.',
    },
  },
  create(context) {
    return {
      MethodDefinition(node) {
        const decorators = node.decorators ?? [];
        const isRouteHandler = decorators.some((decorator) =>
          ROUTE_DECORATORS.has(getDecoratorName(decorator)),
        );
        if (!isRouteHandler) return;

        const hasApiEndpoint = decorators.some(
          (decorator) => getDecoratorName(decorator) === 'ApiEndpoint',
        );
        if (!hasApiEndpoint) {
          context.report({ node, messageId: 'missing' });
        }
      },
    };
  },
};

export default requireApiEndpoint;
