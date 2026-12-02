import type {Request,Response,NextFunction,} from "express";
import { askResearch } from "../services/research.service.js";
import type { AskResearchInput } from "../services/research.service.js";

export const askResearchController = async (req: Request,res: Response,next: NextFunction): Promise<void> => {
  try {
    const requestData = req.body as AskResearchInput;
    const result = await askResearch(requestData);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};
