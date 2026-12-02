
import aiServiceClient from "../config/aiService.config.js";
import articleService from "./article.service.js";

type ResearchTimeRange = "day" | "week" | "month" | "year" | "any";

export interface ResearchOptionsInput {
  include_internal: boolean;
  include_web: boolean;
  max_internal_sources: number;
  max_web_sources: number;
  time_range: ResearchTimeRange;
}

// Public research request
export interface AskResearchInput {
  question: string;
  conversation_id?: string | null;
  research_options: ResearchOptionsInput;
}

// Send a research question to FastAPI
export const askResearch = async (data: AskResearchInput) => {
  const {question, conversation_id = null,research_options,} = data;

  // Retrieve relevant articles from MongoDB when enabled
  const internalSources = research_options.include_internal
    ? await articleService.getSearchArticles(
        question,
        research_options.max_internal_sources
      )
    : [];

  // Prepare the internal FastAPI request
  const researchRequest = {question,conversation_id,research_options,internal_sources: internalSources,};
  const response = await aiServiceClient.post("/api/v1/research/answer",researchRequest);
  return response.data;
};
