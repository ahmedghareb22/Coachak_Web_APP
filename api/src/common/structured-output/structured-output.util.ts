import { z, ZodType } from 'zod';

type ZodLike = ZodType & {
  type?: string;
  shape?: Record<string, ZodType>;
  element?: ZodType;
  options?: readonly string[];
  unwrap?: () => ZodType;
  def?: { minimum?: number; format?: string };
};

export function toJsonSchema(schema: ZodType): object {
  const withJson = schema as ZodLike & {
    toJSONSchema?: () => object;
  };
  if (typeof withJson.toJSONSchema === 'function') {
    return withJson.toJSONSchema();
  }
  return { type: 'object' };
}

export function parseStructured<T>(
  schema: ZodType<T>,
  raw: unknown,
): { success: true; data: T } | { success: false; error: string } {
  const result = schema.safeParse(raw);
  if (result.success) {
    return { success: true, data: result.data };
  }
  const error = result.error.issues
    .map((i) => `${i.path.join('.')}: ${i.message}`)
    .join('; ');
  return { success: false, error };
}

export { z };
