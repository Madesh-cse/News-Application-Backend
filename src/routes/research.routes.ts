
import { Router } from "express"
import { authenticate } from "../middlewares/auth.middleware.js";
import { validateBody } from "../middlewares/validate.middleware.js";
import { askResearchSchema } from "../validators/research.validator.js";
import { askResearchController } from "../controllers/research.controller.js";

const router = Router();
router.use(authenticate);
router.post( "/ask",validateBody(askResearchSchema),askResearchController);

export default router;

// POST /ask
//       |
//       v
//  authenticate
//       |
//       v
//  validateBody
//       |
//       v
// askResearchController
//       |
//       v
//  research.service.ts
//       |
//       v
//    MongoDB
//       |
//       v
//     FastAPI
//       |
//       v
// Tavily + OpenAI
