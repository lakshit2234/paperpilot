import mongoose from "mongoose";

const { Schema } = mongoose;

const commentSchema = new Schema(
  {
    reviewer: { type: String, required: true, trim: true },
    comment: { type: String, required: true, trim: true },
    response: { type: String, default: "", trim: true },
    status: {
      type: String,
      enum: ["pending", "addressed", "rebutted"],
      default: "pending",
    },
  },
  { timestamps: true }
);

const submissionSchema = new Schema(
  {
    venue: { type: String, required: true, trim: true },
    submittedOn: { type: Date, required: true },
    deadline: { type: Date },
    decisionOn: { type: Date },
    status: {
      type: String,
      enum: ["submitted", "under_review", "revision", "accepted", "rejected", "withdrawn"],
      default: "submitted",
    },
    comments: [commentSchema],
  },
  { timestamps: true }
);

const paperSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    abstract: { type: String, default: "", trim: true },
    authors: [{ type: String, trim: true }],
    keywords: [{ type: String, trim: true }],
    stage: {
      type: String,
      enum: ["draft", "submitted", "under_review", "revision", "accepted", "rejected"],
      default: "draft",
    },
    submissions: [submissionSchema],
  },
  { timestamps: true }
);

export default mongoose.model("Paper", paperSchema);