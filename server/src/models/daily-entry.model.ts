import mongoose, { Document, Schema } from "mongoose";

export interface IDailyEntry extends Document {
  userId: mongoose.Types.ObjectId;
  trackerId: mongoose.Types.ObjectId;
  date: string;
  completed: boolean;
  note?: string;
  createdAt: Date;
  updatedAt: Date;
}

const dailyEntrySchema = new Schema<IDailyEntry>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    trackerId: {
      type: Schema.Types.ObjectId,
      ref: "Tracker",
      required: true,
    },

    date: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}-\d{2}$/,
    },

    completed: {
      type: Boolean,
      default: true,
      required: true,
    },

    note: {
      type: String,
      trim: true,
      maxlength: 500,
    },
  },
  {
    timestamps: true,
  },
);

// One entry per user, tracker and calendar date.
dailyEntrySchema.index(
  {
    userId: 1,
    trackerId: 1,
    date: 1,
  },
  {
    unique: true,
  },
);

// Efficiently retrieve a user's activity history.
dailyEntrySchema.index({
  userId: 1,
  date: -1,
});

const DailyEntry = mongoose.model<IDailyEntry>(
  "DailyEntry",
  dailyEntrySchema,
);

export default DailyEntry;