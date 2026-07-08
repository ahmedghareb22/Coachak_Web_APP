export type StubFailureMode = 'timeout' | 'unavailable' | 'rateLimited';

export function hashString(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = (hash << 5) - hash + input.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

export function deterministicEmbed(text: string, dims = 768): number[] {
  const seed = hashString(text);
  const vector: number[] = [];
  for (let i = 0; i < dims; i++) {
    const val = Math.sin(seed * (i + 1) * 0.001) * 0.5;
    vector.push(Number(val.toFixed(6)));
  }
  return vector;
}

export function vectorToPgLiteral(vector: number[]): string {
  return `[${vector.join(',')}]`;
}
