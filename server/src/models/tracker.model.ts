import mongoose, { Document, Schema } from "mongoose";

export type TrackerColor =
  | "blue"
  | "orange"
  | "green"
  | "purple"
  | "pink";

export interface ITracker extends Document {
  userId: mongoose.Types.ObjectId;
  name: string;
  description?: string;
  color: TrackerColor;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const trackerSchema = new Schema<ITracker>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 50,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 200,
    },

    color: {
      type: String,
      enum: ["blue", "orange", "green", "purple", "pink"],
      default: "blue",
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

// Efficiently retrieve a user's trackers.
trackerSchema.index({ userId: 1, createdAt: -1 });

const Tracker = mongoose.model<ITracker>("Tracker", trackerSchema);

export default Tracker;
