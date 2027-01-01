import mongoose, { Schema } from "mongoose";

export const EMOJIS = ["👏", "🔥", "❤️", "💪", "🎉"];
const userRef = { type: Schema.Types.ObjectId, ref: "User", required: true } as const;

const postSchema = new Schema(
  {
    author: userRef,
    text: { type: String, required: true, maxlength: 1000 },
    reactions: [new Schema({ user: userRef, emoji: { type: String, enum: EMOJIS } }, { _id: false })],
    comments: [
      new Schema(
        {
          author: userRef,
          text: { type: String, required: true, maxlength: 300 },
          parentId: { type: Schema.Types.ObjectId, default: null },
        },
        { timestamps: true },
      ),
    ],
    reports: [{ type: Schema.Types.ObjectId }],
  },
  { timestamps: true },
);
postSchema.index({ createdAt: -1 });
postSchema.index({ author: 1, createdAt: -1 });

const followSchema = new Schema({ follower: userRef, following: userRef });
followSchema.index({ follower: 1, following: 1 }, { unique: true });
followSchema.index({ following: 1 });

export const Post = mongoose.model("Post", postSchema);
export const Follow = mongoose.model("Follow", followSchema);