import type { Request, Response, NextFunction } from "express";
import userArticleMatchService from "../services/userArticleMatch.service.js";
import ApiError from "../utils/ApiError.js";

export const getPersonalizedFeed = async (req: Request,res: Response,next: NextFunction) => {
  try {
    const userId = req.user?.sub;
    if (!userId) {
      throw new ApiError(401, "Unauthorized");
    }
    const pageValue = req.query.page;
    const limitValue = req.query.limit;
    const page = Number(pageValue ?? 1);
    const limit = Number(limitValue ?? 20);

    if (
      !Number.isInteger(page) ||
      !Number.isInteger(limit) ||
      page < 1 ||
      limit < 1
    ) {
      throw new ApiError(400, "Page and limit must be positive integers");
    }
    const feed = await userArticleMatchService.getPersonalizedFeed(userId,page, limit);
    return res.status(200).json({
      success: true,
      message: "Personalized news feed retrieved successfully",
      data: feed.items,
      pagination: feed.pagination,
    });
  } catch (error) {
    next(error);
  }
};


export const updatePersonalizedArticleStatus = async (req: Request,res: Response,next: NextFunction) => {
  try {
    const userId = req.user?.sub;
    const matchId = req.params.matchId;
    const { status } = req.body;
    if (!userId) {
      throw new ApiError(401, "Unauthorized");
    }
    if (typeof matchId !== "string") {
      throw new ApiError(400, "Invalid match ID");
    }
    if (!["unread", "read", "dismissed"].includes(status)) {
      throw new ApiError(400, "Invalid article status");
    }
    const updatedMatch = await userArticleMatchService.updateMatchStatus(
      userId,
      matchId,
      status
    );

    return res.status(200).json({
      success: true,
      message: "Personalized article status updated successfully",
      data: updatedMatch,
    });
  } catch (error) {
    next(error);
  }
};

