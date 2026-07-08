export declare class AppController {
    root(): {
        success: boolean;
        data: {
            service: string;
            milestone: string;
            status: string;
            basePath: string;
            healthPath: string;
            aiPaths: string[];
        };
    };
    health(): {
        success: boolean;
        data: {
            status: string;
            provider: "stub" | "gemini";
        };
    };
}
