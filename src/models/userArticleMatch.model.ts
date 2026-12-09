import mongoose, { Schema, InferSchemaType } from "mongoose";

const matchedTopicSchema = new Schema(
  {
    topicId: {
      type: Schema.Types.ObjectId,
      ref: "UserTopic",
      required: true,
    },
    topic: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { _id: false }
);

const userArticleMatchSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    articleId: {
      type: Schema.Types.ObjectId,
      ref: "Article",
      required: true,
    },

    matchedTopics: {
      type: [matchedTopicSchema],
      required: true,
      validate: {
        validator: (topics: unknown[]) => topics.length > 0,
        message: "At least one matched topic is required",
      },
    },

    relevanceScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },

    matchReason: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },

    status: {
      type: String,
      enum: ["unread", "read", "dismissed"],
      default: "unread",
    },

    matchedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Prevent duplicate matches for the same user and article.
userArticleMatchSchema.index(
  { userId: 1, articleId: 1 },
  { unique: true }
);

// Optimize personalized feed queries.
userArticleMatchSchema.index({
  userId: 1,
  status: 1,
  matchedAt: -1,
});

export type UserArticleMatch = InferSchemaType<
  typeof userArticleMatchSchema
>;

const UserArticleMatchModel = mongoose.model(
  "UserArticleMatch",
  userArticleMatchSchema
);

export default UserArticleMatchModel;
