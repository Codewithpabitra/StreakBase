import mongoose, { Document, Schema } from "mongoose";

export type TrackerColor =
  | "blue"
  | "orange"
  | "green"
  | "purple"
  | "pink";

export type GoalType = "quantity" | "duration";

export interface ITrackerGoal {
  type: GoalType;
  target: number;
  unit: string;
  startDate: Date;
  deadline?: Date;
}

export interface ITracker extends Document {
  userId: mongoose.Types.ObjectId;
  name: string;
  description?: string;
  color: TrackerColor;
  isActive: boolean;
  isPublic: boolean;
  goal?: ITrackerGoal;
  createdAt: Date;
  updatedAt: Date;
}

const goalSchema = new Schema<ITrackerGoal>(
  {
    type: {
      type: String,
      enum: ["quantity", "duration"],
      required: true,
    },

    target: {
      type: Number,
      required: true,
      min: 1,
    },

    unit: {
      type: String,
      required: true,
      trim: true,
      maxlength: 30,
    },

    startDate: {
      type: Date,
      required: true,
      default: Date.now,
    },

    deadline: {
      type: Date,
    },
  },
  {
    _id: false,
  },
);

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

    isPublic: {
      type: Boolean,
      default: false,
    },

    goal: {
      type: goalSchema,
      default: undefined,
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