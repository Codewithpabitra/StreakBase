import mongoose, { Document, Schema } from "mongoose";

export interface IDailyTask extends Document {
  userId: mongoose.Types.ObjectId;
  trackerId: mongoose.Types.ObjectId;
  date: string;
  title: string;
  completed: boolean;
  completedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const dailyTaskSchema = new Schema<IDailyTask>(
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
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 200,
    },
    completed: {
      type: Boolean,
      default: false,
      required: true,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

dailyTaskSchema.index({
  userId: 1,
  trackerId: 1,
  date: 1,
});

dailyTaskSchema.index({
  userId: 1,
  trackerId: 1,
  date: -1,
});

const DailyTask = mongoose.model<IDailyTask>(
  "DailyTask",
  dailyTaskSchema,
);

export default DailyTask;