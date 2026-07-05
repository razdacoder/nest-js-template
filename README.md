# NestJS Template

Opinionated NestJS starter with:

- **Zod** for all validation (request bodies, params, query, env vars) via [`nestjs-zod`](https://github.com/BenLorantfy/nestjs-zod), with request/response schemas derived straight from the Drizzle table via [`drizzle-zod`](https://orm.drizzle.team/docs/zod) so the DB schema is the single source of truth
- **Drizzle ORM** (PostgreSQL) for data access
- **OpenAPI docs served with [Scalar](https://scalar.com/)** at `/docs`, with tags + a description compulsory on every endpoint (enforced by a custom eslint rule)
- A consistent JSON response envelope on every endpoint:
  ```json
  { "statusCode": 200, "message": "Request successful", "success": true, "data": {} }
  ```
- Structured HTTP request logging on every request

## Getting started

```bash
pnpm install
cp .env.example .env   # point DATABASE_URL at your Postgres instance
pnpm run db:push       # or db:generate + db:migrate for versioned migrations
pnpm run start:dev
```

- API: `http://localhost:3000`
- Docs (Scalar): `http://localhost:3000/docs`

## Response envelope

Every route response is wrapped by the global `ResponseInterceptor`
([src/common/interceptors/response.interceptor.ts](src/common/interceptors/response.interceptor.ts)):

```ts
{ statusCode: number, message: string, success: true, data: T }
```

Errors go through the global `HttpExceptionFilter`
([src/common/filters/http-exception.filter.ts](src/common/filters/http-exception.filter.ts)) and mirror the
shape with `success: false, data: null`. Zod validation failures are flattened into a readable `message`.

Override the success message per-route with `@ResponseMessage('...')`
([src/common/decorators/response-message.decorator.ts](src/common/decorators/response-message.decorator.ts)).

## Validation with Zod

When a DTO maps to a DB table, derive its schema from Drizzle with `drizzle-zod` instead of hand-writing it,
so column types/constraints and validation never drift apart. The result is a normal `ZodObject`, so it stays
extendable with `.omit()`, `.partial()`, `.extend()`, etc:

```ts
export const createUserSchema = createInsertSchema(users, {
  name: (schema) => schema.min(1),
  email: () => z.email(),
}).omit({ id: true, createdAt: true, updatedAt: true });

export class CreateUserDto extends createZodDto(createUserSchema) {}

// update-user.dto.ts — extended from the same base schema
export const updateUserSchema = createUserSchema.partial();
export class UpdateUserDto extends createZodDto(updateUserSchema) {}
```

`ZodValidationPipe` is registered globally, so every `@Body()`/`@Param()`/`@Query()` typed with a zod DTO is
validated automatically — no per-route wiring needed.

To document a route's response shape in OpenAPI (wrapped in the envelope), use `@ApiResponseData(SomeDto)`
([src/common/decorators/api-response-data.decorator.ts](src/common/decorators/api-response-data.decorator.ts)).

## OpenAPI tags, summary & description (compulsory)

Every route must be decorated with `@ApiEndpoint({ tags, summary, description })`
([src/common/decorators/api-endpoint.decorator.ts](src/common/decorators/api-endpoint.decorator.ts)):

```ts
@Get(':id')
@ApiEndpoint({
  tags: ['Users'],
  summary: 'Get user',        // short label shown in the Scalar sidebar
  description: 'Get a single user by id', // longer text on the operation page
})
findOne(@Param('id', ParseIntPipe) id: number) { ... }
```

`tags`, `summary` and `description` are all required by the type signature, and a custom eslint rule
([eslint-rules/require-api-endpoint.mjs](eslint-rules/require-api-endpoint.mjs)) fails `pnpm run lint` if any
`@Get`/`@Post`/`@Put`/`@Patch`/`@Delete` handler is missing `@ApiEndpoint` entirely — so an endpoint can't ship
without OpenAPI tags, a sidebar label, and a description.

`SwaggerModule.createDocument` is called with `{ autoTagControllers: false }` in
[src/main.ts](src/main.ts) — by default `@nestjs/swagger` also auto-generates a tag from the controller's
class name, which would double up with the explicit tag from `@ApiEndpoint` and make every route show up
twice in the Scalar sidebar.

## HTTP logging

`HttpLoggerMiddleware` ([src/common/middleware/http-logger.middleware.ts](src/common/middleware/http-logger.middleware.ts))
is applied globally in `AppModule.configure()` and logs `METHOD url status - duration - ip` for every request
via Nest's built-in `Logger`.

## Database (Drizzle)

Schema files live in [src/database/schema](src/database/schema). The Postgres connection and Drizzle client
are provided globally via `DrizzleModule` ([src/database/drizzle.module.ts](src/database/drizzle.module.ts))
— inject it with `@Inject(DRIZZLE) private readonly db: DrizzleDb`.

```bash
pnpm run db:generate   # generate SQL migrations from schema changes
pnpm run db:migrate    # apply migrations
pnpm run db:push       # push schema directly (no migration files, good for local dev)
pnpm run db:studio     # browse data with Drizzle Studio
```

## Example module

[src/modules/users](src/modules/users) is a full reference implementation (controller → service → repository →
Drizzle) showing how the pieces fit together. Copy this folder's structure for new features:

```
modules/<feature>/
  dto/
    create-<feature>.dto.ts   # zod schema + createZodDto
    update-<feature>.dto.ts
    <feature>-response.dto.ts # documents the response shape
  <feature>.repository.ts     # Drizzle queries
  <feature>.service.ts        # business logic, throws Nest exceptions
  <feature>.controller.ts     # routes, wired to ResponseMessage/ApiResponseData
  <feature>.module.ts
```

## Scripts

| Script | Description |
| --- | --- |
| `pnpm run start:dev` | Start in watch mode |
| `pnpm run build` | Compile to `dist/` |
| `pnpm run lint` | ESLint (with `--fix`) |
| `pnpm test` / `test:e2e` | Unit / e2e tests |
| `pnpm run db:generate` \| `db:migrate` \| `db:push` \| `db:studio` | Drizzle Kit |
