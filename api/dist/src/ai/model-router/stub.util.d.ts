export type StubFailureMode = 'timeout' | 'unavailable' | 'rateLimited';
export declare function hashString(input: string): number;
export declare function deterministicEmbed(text: string, dims?: number): number[];
export declare function vectorToPgLiteral(vector: number[]): string;
