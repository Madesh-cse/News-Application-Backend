
import mongoose from "mongoose";

import UserArticleMatchModel from "../models/userArticleMatch.model.js";
import ApiError from "../utils/ApiError.js";

interface CreateMatchInput {
  userId: string;
  articleId: string;
  matchedTopics: {
    topicId: string;
    topic: string;
  }[];
  relevanceScore: number;
  matchReason: string;
}

class UserArticleMatchService {
  // Save a personalized article match.
  async saveMatch(data: CreateMatchInput) {
    const {userId,articleId,matchedTopics,relevanceScore,matchReason,} = data;
    if (!mongoose.isValidObjectId(userId) ||!mongoose.isValidObjectId(articleId)) {
      throw new ApiError(400, "Invalid user or article ID");
    }

    if (matchedTopics.length === 0) {
      throw new ApiError(422, "At least one matched topic is required");
    }

    for (const matchedTopic of matchedTopics) {
      if (!mongoose.isValidObjectId(matchedTopic.topicId)) {
        throw new ApiError(400, "Invalid topic ID");
      }
    }

    // Update an existing match or insert a new one.
    const match = await UserArticleMatchModel.findOneAndUpdate(
      { userId, articleId },
      {
        $set: {
          matchedTopics,
          relevanceScore,
          matchReason,
        },
        $setOnInsert: {
          userId,
          articleId,
        },
      },
      {
        upsert: true,
        new: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    return match;
  }

  // Retrieve a user's personalized news feed.
  async getUserMatches(userId: string, limit = 20) {
    if (!mongoose.isValidObjectId(userId)) {
      throw new ApiError(400, "Invalid user ID");
    }
    const safeLimit = Math.min(Math.max(Math.trunc(limit), 1), 50);
    return UserArticleMatchModel.find({
      userId,
      status: { $ne: "dismissed" },
    })
      .populate({
        path: "articleId",
        select: "title slug description coverImage publishedAt category source",
      })
      .sort({ relevanceScore: -1, matchedAt: -1 })
      .limit(safeLimit)
      .lean();
  }

  // Update match status.
  async updateMatchStatus(userId: string,matchId: string,status: "unread" | "read" | "dismissed") {
    if (!mongoose.isValidObjectId(userId) ||!mongoose.isValidObjectId(matchId)) {
      throw new ApiError(400, "Invalid user or match ID");
    }
    const match = await UserArticleMatchModel.findOneAndUpdate(
      { _id: matchId, userId },
      { $set: { status } },
      { new: true, runValidators: true }
    );

    if (!match) {
      throw new ApiError(404, "Article match not found");
    }

    return match;
  }
}

const userArticleMatchService = new UserArticleMatchService();
export default userArticleMatchService;
