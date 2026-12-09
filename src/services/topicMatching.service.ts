
import UserTopicModel from "../models/userTopic.model.js";
import {matchArticleToTopics,} from "./ai.service.js";
import userArticleMatchService from "./userArticleMatch.service.js";

interface NewArticleForMatching {
  _id: string;
  title: string;
  description?: string | null;
  content?: string | null;
  category?: unknown;
}

class TopicMatchingService {
  async processNewArticle(article: NewArticleForMatching) {
    const activeTopics = await UserTopicModel.find({
      isActive: true,
    }).lean();

    if (activeTopics.length === 0) {
      return {
        processedUsers: 0,
        matchedUsers: 0,
        savedMatches: 0,
        failedUsers: 0,
      };
    }

    // Group active topics by user.
    const userTopicsMap = new Map<string, typeof activeTopics>();
    for (const topic of activeTopics) {
      const userId = topic.userId.toString();
      const existingTopics = userTopicsMap.get(userId) ?? [];
      existingTopics.push(topic);
      userTopicsMap.set(userId, existingTopics);
    }

    let processedUsers = 0;
    let matchedUsers = 0;
    let savedMatches = 0;
    let failedUsers = 0;

    // Process each user's topics independently.
    for (const [userId, topics] of userTopicsMap) {
      processedUsers++;

      try {
        const result = await matchArticleToTopics({
          article: {
            title: article.title.slice(0, 500),
            description: (article.description ?? "").slice(0, 2000),
            content: (article.content ?? "").slice(0, 15000),
            category: String(article.category ?? "").slice(0, 100),
          },

          topics: topics.map((topic) => ({
            topic_id: topic._id.toString(),
            topic: topic.topic,
            keywords: topic.keywords,
          })),
        });

        // Do not save irrelevant articles.
        if (result.matched_topics.length === 0) {
          continue;
        }
        matchedUsers++;
        await userArticleMatchService.saveMatch({
          userId,
          articleId: article._id,
          matchedTopics: result.matched_topics.map((topic) => ({
            topicId: topic.topic_id,
            topic: topic.topic,
          })),
          relevanceScore: result.relevance_score,
          matchReason: result.match_reason,
        });
        savedMatches++;
      } catch (error) {
        failedUsers++;
        console.error(
          `[Topic Matching] Failed for user ${userId}, article ${article._id}:`,
          error
        );
      }
    }
    return {
      processedUsers,
      matchedUsers,
      savedMatches,
      failedUsers,
    };
  }
}

const topicMatchingService = new TopicMatchingService();
export default topicMatchingService;
