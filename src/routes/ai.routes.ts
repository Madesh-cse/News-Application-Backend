import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import {validateBody,validateParams,} from "../middlewares/validate.middleware.js";
import {articleAIParamsSchema,explainArticleSchema,multilingualArticleSchema,} from "../validators/ai.validator.js";
import {explainArticle,extractArticleEntities,classifyArticle,analyzeArticleSentiment,translateArticle,} from "../controllers/ai.controller.js";

const router = Router();
router.use(authenticate);

router.post("/articles/:articleId/explain", validateParams(articleAIParamsSchema),validateBody(explainArticleSchema), explainArticle);
router.post("/articles/:articleId/entities",validateParams(articleAIParamsSchema),extractArticleEntities);
router.post("/articles/:articleId/classify",validateParams(articleAIParamsSchema),classifyArticle);
router.post("/articles/:articleId/sentiment",validateParams(articleAIParamsSchema), analyzeArticleSentiment);
router.post("/articles/:articleId/multilingual",validateParams(articleAIParamsSchema),validateBody(multilingualArticleSchema),translateArticle);

export default router;


// POST /articles/:articleId/explain
//              |
//              v
//        authenticate
//              |
//              v
//        validateParams
//              |
//              v
//         validateBody
//              |
//              v
//        explainArticle
//              |
//              v
//         ai.service.ts
//              |
//              v
//           FastAPI
