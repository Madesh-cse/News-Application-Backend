
import aiServiceClient from "../config/aiService.config.js";

// Common article data sent to FastAPI
interface ArticleAIInput {
  title: string;
  description: string;
  content: string;
}

// Topic matching request types
export interface TopicMatchArticleInput {
  title: string;
  description: string;
  content: string;
  category: string;
}

export interface TopicMatchCandidate {
  topic_id: string;
  topic: string;
  keywords: string[];
}

export interface TopicMatchInput {
  article: TopicMatchArticleInput;
  topics: TopicMatchCandidate[];
}

// Topic matching response types
export interface MatchedTopic {
  topic_id: string;
  topic: string;
}

export interface TopicMatchResponse {
  matched_topics: MatchedTopic[];
  relevance_score: number;
  match_reason: string;
}

type ExplanationLevel = "beginner" | "intermediate" | "expert";
type Language = "en" | "ta";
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

// Match a news article against active user topics
export const matchArticleToTopics = async (data: TopicMatchInput): Promise<TopicMatchResponse> => {
  const response = await aiServiceClient.post<TopicMatchResponse>("/api/v1/ai/topic-match",data);
  return response.data;
};