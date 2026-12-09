import { z } from "zod";

const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid MongoDB ObjectId");

const topicFields = {
  topic: z
    .string()
    .trim()
    .min(2, "Topic must contain at least 2 characters")
    .max(100, "Topic cannot exceed 100 characters"),

  keywords: z
    .array(
      z.string()
        .trim()
        .min(2, "Keyword must contain at least 2 characters")
        .max(50, "Keyword cannot exceed 50 characters")
    )
    .max(15, "Maximum 15 keywords are allowed")
    .optional()
    .refine(
      (keywords) =>
        !keywords ||
        new Set(keywords.map((keyword) => keyword.toLowerCase())).size ===
          keywords.length,
      "Duplicate keywords are not allowed"
    ),
};

export const createTopicSchema = z
  .object(topicFields)
  .strict();

export const updateTopicSchema = z
  .object(topicFields)
  .partial()
  .strict()
  .refine(
    (data) => Object.keys(data).length > 0,
    "At least one field is required for update"
  );

// Topic ID parameter validation
export const topicIdParamsSchema = z
  .object({
    topicId: objectIdSchema,
  })
  .strict();
