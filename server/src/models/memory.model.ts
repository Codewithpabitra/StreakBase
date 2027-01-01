import { Schema, model } from "mongoose";

const memorySchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    publicId: { type: String, required: true },
    caption: { type: String, trim: true, maxlength: 80, default: "" },
    date: { type: String, required: true }, // YYYY-MM-DD
  },
  { timestamps: true },
);

export const Memory = model("Memory", memorySchema);