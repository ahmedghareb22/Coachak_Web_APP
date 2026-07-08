import { z } from 'zod';
export declare const TemplateItemInputSchema: z.ZodObject<{
    exerciseId: z.ZodString;
    sortOrder: z.ZodNumber;
    defaultSets: z.ZodOptional<z.ZodNumber>;
    defaultReps: z.ZodOptional<z.ZodNumber>;
    defaultWeight: z.ZodOptional<z.ZodNumber>;
}, z.core.$strip>;
export declare const CreateTemplateSchema: z.ZodObject<{
    name: z.ZodString;
    items: z.ZodArray<z.ZodObject<{
        exerciseId: z.ZodString;
        sortOrder: z.ZodNumber;
        defaultSets: z.ZodOptional<z.ZodNumber>;
        defaultReps: z.ZodOptional<z.ZodNumber>;
        defaultWeight: z.ZodOptional<z.ZodNumber>;
    }, z.core.$strip>>;
}, z.core.$strip>;
export declare const UpdateTemplateSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    items: z.ZodOptional<z.ZodArray<z.ZodObject<{
        exerciseId: z.ZodString;
        sortOrder: z.ZodNumber;
        defaultSets: z.ZodOptional<z.ZodNumber>;
        defaultReps: z.ZodOptional<z.ZodNumber>;
        defaultWeight: z.ZodOptional<z.ZodNumber>;
    }, z.core.$strip>>>;
}, z.core.$strip>;
export declare const UpsertScheduleSchema: z.ZodObject<{
    templateId: z.ZodNullable<z.ZodString>;
}, z.core.$strip>;
export declare const WeekdayParamSchema: z.ZodEnum<{
    sun: "sun";
    tue: "tue";
    thu: "thu";
    mon: "mon";
    wed: "wed";
    fri: "fri";
    sat: "sat";
}>;
