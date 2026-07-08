import { ZodType } from 'zod';
import { hashString } from './stub.util';

type ZodLike = ZodType & {
  type?: string;
  shape?: Record<string, ZodType>;
  element?: ZodType;
  options?: readonly string[];
  unwrap?: () => ZodType;
};

function getNumberBounds(schema: ZodLike): { min?: number; max?: number } {
  const withBounds = schema as ZodLike & {
    minValue?: number;
    maxValue?: number;
  };
  if (
    typeof withBounds.minValue === 'number' ||
    typeof withBounds.maxValue === 'number'
  ) {
    return {
      min: withBounds.minValue,
      max: withBounds.maxValue,
    };
  }

  const checks = (
    schema as {
      def?: {
        checks?: Array<{
          _zod?: {
            def?: {
              minimum?: { value?: number };
              maximum?: { value?: number };
            };
          };
        }>;
      };
    }
  ).def?.checks;

  let min: number | undefined;
  let max: number | undefined;

  if (checks) {
    for (const check of checks) {
      const minimum = check._zod?.def?.minimum?.value;
      if (typeof minimum === 'number') min = minimum;
      const maximum = check._zod?.def?.maximum?.value;
      if (typeof maximum === 'number') max = maximum;
    }
  }

  return { min, max };
}

function fillNumber(schema: ZodLike, seed: number): number {
  const { min, max } = getNumberBounds(schema);
  let value = (seed % 100) + 1;

  if (max !== undefined && max <= 1) {
    value = (seed % 100) / 100;
  }

  if (min !== undefined && value < min) value = min;
  if (max !== undefined && value > max) value = max;

  return value;
}

function getArrayLength(schema: ZodLike): number {
  const checks = (
    schema as {
      def?: {
        checks?: Array<{
          _zod?: {
            def?: {
              exactLength?: { value?: number };
              minimum?: { value?: number };
            };
          };
        }>;
      };
    }
  ).def?.checks;
  if (checks && checks.length > 0) {
    for (const check of checks) {
      const exact = check._zod?.def?.exactLength?.value;
      if (typeof exact === 'number') return exact;
      const min = check._zod?.def?.minimum?.value;
      if (typeof min === 'number') return min;
    }
  }
  return 1;
}

export function fillFromZodSchema(schema: ZodType, seedText: string): unknown {
  const s = schema as ZodLike;
  const seed = hashString(seedText);

  if (s.type === 'object' && s.shape) {
    const result: Record<string, unknown> = {};
    for (const [key, child] of Object.entries(s.shape)) {
      result[key] = fillFromZodSchema(child, `${seedText}.${key}`);
    }
    return result;
  }

  if (s.type === 'string') {
    const format = (s as { format?: string | null }).format;
    if (format === 'datetime' || format === 'date-time') {
      return new Date().toISOString();
    }
    return `stub-${seed % 10000}-${seedText.slice(0, 8)}`;
  }

  if (s.type === 'number' || s.type === 'int') {
    return fillNumber(s, seed);
  }

  if (s.type === 'boolean') {
    return seed % 2 === 0;
  }

  if (s.type === 'enum' && s.options && s.options.length > 0) {
    return s.options[0];
  }

  if (s.type === 'array' && s.element) {
    const len = getArrayLength(s);
    const items: unknown[] = [];
    for (let i = 0; i < len; i++) {
      items.push(fillFromZodSchema(s.element, `${seedText}[${i}]`));
    }
    return items;
  }

  if (s.type === 'nullable' && typeof s.unwrap === 'function') {
    return fillFromZodSchema(s.unwrap(), seedText);
  }

  if (s.type === 'optional' && typeof s.unwrap === 'function') {
    return fillFromZodSchema(s.unwrap(), seedText);
  }

  if (s.type === 'default' && typeof s.unwrap === 'function') {
    return fillFromZodSchema(s.unwrap(), seedText);
  }

  return null;
}

export function fillSchemaDeterministic(
  schema: ZodType,
  seedText: string,
): unknown {
  return fillFromZodSchema(schema, seedText);
}
