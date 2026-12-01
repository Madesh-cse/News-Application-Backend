import type { Request, Response, NextFunction } from "express";
import articleService from "../services/article.service.js";
import {explainNews,extractEntities,classifyNews,analyzeSentiment, processMultilingualNews,} from "../services/ai.service.js";
import ApiError from "../utils/ApiError.js";

// Extract and validate the article ID from route parameters
const getArticleId = (req: Request): string => {
  const articleId = req.params.articleId;
  if (typeof articleId !== "string") {
    throw new ApiError(400, "Invalid article ID");
  }
  return articleId;
};

// Fetch an article and prepare its content for AI processing
const getPublishedArticleInput = async (articleId: string) => {
  const article = await articleService.getarticleById(articleId);
  if (
    article.status !== "published" ||
    article.isDeleted === true ||
    (article.expiresAt && article.expiresAt <= new Date())
  ) {
    throw new ApiError(404, "Published article not found");
  }
  const content = article.content?.trim();

  // FastAPI requires at least 50 characters of article content
  if (!content || content.length < 50) {
    throw new ApiError(
      422,
      "This article does not contain enough full text for AI processing"
    );
  }
  return {
    title: article.title,
    description: article.description,
    content,
  };
};

// 1. Explain article
export const explainArticle = async (req: Request,res: Response, next: NextFunction) => {
  try {
    const articleId = getArticleId(req);
    const article = await getPublishedArticleInput(articleId);
    const result = await explainNews({
      ...article,
      level: req.body.level,
    });
    return res.status(200).json({
      success: true,
      message: "Article explanation generated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// 2. Extract article entities
export const extractArticleEntities = async ( req: Request,res: Response,next: NextFunction) => {
  try {
    const articleId = getArticleId(req);
    const article = await getPublishedArticleInput(articleId);
    const result = await extractEntities(article);
    return res.status(200).json({
      success: true,
      message: "Article entities extracted successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// 3. Classify article
export const classifyArticle = async (req: Request,res: Response,next: NextFunction) => {
  try {
    const articleId = getArticleId(req);
    const article = await getPublishedArticleInput(articleId);
    const result = await classifyNews(article);
    return res.status(200).json({
      success: true,
      message: "Article classified successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// 4. Analyze article sentiment
export const analyzeArticleSentiment = async ( req: Request,res: Response,next: NextFunction) => {
  try {
    const articleId = getArticleId(req);
    const article = await getPublishedArticleInput(articleId);
    const result = await analyzeSentiment(article);
    return res.status(200).json({
      success: true,
      message: "Article sentiment analyzed successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// 5. Translate article
export const translateArticle = async (req: Request,res: Response,next: NextFunction) => {
  try {
    const articleId = getArticleId(req);
    const article = await getPublishedArticleInput(articleId);
    const result = await processMultilingualNews({
      ...article,
      source_language: req.body.source_language,
      target_language: req.body.target_language,
    });
    return res.status(200).json({
      success: true,
      message: "Article translated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
