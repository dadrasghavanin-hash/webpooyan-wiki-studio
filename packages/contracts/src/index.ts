import { z } from "zod";
export const documentKindSchema=z.enum(["folder","document"]);
export const documentInputSchema=z.object({title:z.string().min(1).max(240),slug:z.string().min(1).max(240).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),kind:documentKindSchema.default("document"),parentId:z.string().uuid().nullable().optional(),summary:z.string().max(2000).default(""),schema:z.record(z.unknown()).default({}),content:z.record(z.unknown()).default({}),tags:z.array(z.string().max(60)).default([])});
export const relationInputSchema=z.object({targetId:z.string().uuid(),type:z.string().min(1).max(80),label:z.string().max(160).optional()});
export type DocumentInput=z.infer<typeof documentInputSchema>;
