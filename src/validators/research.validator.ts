
import { z } from "zod";

export const askResearchSchema = z
  .object({
    question: z
      .string()
      .trim()
      .min(5, "Research question must contain at least 5 characters.")
      .max(2000, "Research question cannot exceed 2000 characters."),

    conversation_id: z
      .string()
      .trim()
      .min(1, "Conversation ID cannot be empty.")
      .nullable()
      .optional(),

    research_options: z
      .object({
        include_internal: z.boolean().default(true),
        include_web: z.boolean().default(true),
        max_internal_sources: z
          .number()
          .int()
          .min(1, "At least one internal source must be allowed.")
          .max(10, "Maximum 10 internal sources allowed.")
          .default(5),

        max_web_sources: z
          .number()
          .int()
          .min(1, "At least one web source must be allowed.")
          .max(10, "Maximum 10 web sources allowed.")
          .default(5),

        time_range: z
          .enum(["day", "week", "month", "year", "any"])
          .default("any"),
      })
      .default({
        include_internal: true,
        include_web: true,
        max_internal_sources: 5,
        max_web_sources: 5,
        time_range: "any",
      }),
  })
  .refine(
    (data) =>
      data.research_options.include_internal ||
      data.research_options.include_web,
    {
      message: "At least one research source must be enabled.",
      path: ["research_options"],
    }
  );

export type AskResearchValidatorInput = z.infer<
  typeof askResearchSchema
>;
