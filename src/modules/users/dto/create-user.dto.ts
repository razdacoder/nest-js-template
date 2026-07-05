import { createInsertSchema } from 'drizzle-zod';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { users } from '../../../database/schema';

export const createUserSchema = createInsertSchema(users, {
  name: (schema) => schema.min(1),
  email: () => z.email(),
}).omit({ id: true, createdAt: true, updatedAt: true });

export class CreateUserDto extends createZodDto(createUserSchema) {}
