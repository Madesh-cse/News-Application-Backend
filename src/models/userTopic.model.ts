  import mongoose, { Schema, InferSchemaType } from "mongoose";

  const userTopicSchema = new Schema(
    {
      userId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: [true, "User ID is required"],
        index: true,
      },

      topic: {
        type: String,
        required: [true, "Topic is required"],
        trim: true,
        minlength: [2, "Topic must contain at least 2 characters"],
        maxlength: [100, "Topic cannot exceed 100 characters"],
      },

      keywords: {
        type: [String],
        default: [],
        validate: {
          validator: (keywords: string[]) =>
            keywords.every(
              (keyword) =>
                keyword.trim().length >= 2 &&
                keyword.trim().length <= 50
            ),
          message: "Each keyword must contain 2–50 characters",
        },
      },

      isActive: {
        type: Boolean,
        default: true,
      },
    },
    {
      timestamps: true,
    }
  );

  // Prevent duplicate topics for the same user.
  userTopicSchema.index(
    { userId: 1, topic: 1 },
    { unique: true }
  );

  export type UserTopic = InferSchemaType<typeof userTopicSchema>;
  const UserTopicModel = mongoose.model("UserTopic", userTopicSchema);
  export default UserTopicModel;
