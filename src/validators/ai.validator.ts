import { z } from "zod";

// Validate MongoDB Article ID
export const articleAIParamsSchema = z.object({
  articleId: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid article ID"),
});

// Validate news explanation request
export const explainArticleSchema = z.object({
  level: z.enum([
    "beginner",
    "intermediate",
    "expert",
  ]),
});

// Validate multilingual news request
export const multilingualArticleSchema = z.object({
  source_language: z.enum(["en", "ta"]),
  target_language: z.enum(["en", "ta"]),
}).refine(
  (data) => data.source_language !== data.target_language,
  {
    message: "Source and target languages must be different",
    path: ["target_language"],
  }
);
