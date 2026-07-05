import { createSelectSchema } from 'drizzle-zod';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { users } from '../../../database/schema';

export const userResponseSchema = createSelectSchema(users, {
  email: () => z.email(),
  createdAt: () => z.iso.datetime(),
  updatedAt: () => z.iso.datetime(),
});

export class UserResponseDto extends createZodDto(userResponseSchema) {}
