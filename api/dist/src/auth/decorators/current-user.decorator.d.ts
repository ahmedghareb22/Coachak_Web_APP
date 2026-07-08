export type AuthenticatedUser = {
    id: string;
    role: string;
    sessionId: string;
};
export declare const CurrentUser: (...dataOrPipes: unknown[]) => ParameterDecorator;
