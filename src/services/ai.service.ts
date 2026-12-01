
import aiServiceClient from "../config/aiService.config.js";

// Common article data sent to FastAPI
interface ArticleAIInput {
  title: string;
  description: string;
  content: string;
}

// Supported explanation levels
type ExplanationLevel = "beginner" | "intermediate" | "expert";
type Language = "en" | "ta";
// News explanation request
interface ExplainNewsInput extends ArticleAIInput {
  level: ExplanationLevel;
}
interface MultilingualNewsInput extends ArticleAIInput {
  source_language: Language;
  target_language: Language;
}
// Generic AI response
export interface AIServiceResponse<T = unknown> {
  success: boolean;
  [key: string]: unknown;
  data?: T;
}

// Explain news at different levels
export const explainNews = async (data: ExplainNewsInput) => {
  const response = await aiServiceClient.post(
    "/api/v1/ai/explain",
    data
  );

  return response.data;
};

// Extract named entities
export const extractEntities = async (data: ArticleAIInput) => {
  const response = await aiServiceClient.post(
    "/api/v1/ai/entities",
    data
  );

  return response.data;
};

// Classify news into categories
export const classifyNews = async (data: ArticleAIInput) => {
  const response = await aiServiceClient.post(
    "/api/v1/ai/classify",
    data
  );

  return response.data;
};

// Analyze news sentiment
export const analyzeSentiment = async (data: ArticleAIInput) => {
  const response = await aiServiceClient.post(
    "/api/v1/ai/sentiment",
    data
  );

  return response.data;
};

// Translate and generate multilingual news content
export const processMultilingualNews = async (
  data: MultilingualNewsInput
) => {
  const response = await aiServiceClient.post(
    "/api/v1/ai/multilingual",
    data
  );

  return response.data;
};
