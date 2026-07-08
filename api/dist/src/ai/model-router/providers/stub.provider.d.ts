import { ModelProvider, StructuredRequest, StructuredResponse } from '../model-provider.interface';
import { type StubFailureMode } from '../stub.util';
export declare class StubModelProvider implements ModelProvider {
    readonly name = "stub";
    private failureMode?;
    setFailureMode(mode: StubFailureMode | undefined): void;
    generateStructured(req: StructuredRequest<unknown>): Promise<StructuredResponse>;
    embed(text: string): Promise<number[]>;
    private throwIfFailureMode;
}
