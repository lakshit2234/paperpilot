import Paper from "../models/Paper.js";

const findSubmission = async (paperId, subId) => {
  const paper = await Paper.findById(paperId);
  if (!paper) return { error: "Paper not found" };
  const submission = paper.submissions.id(subId);
  if (!submission) return { error: "Submission not found" };
  return { paper, submission };
};

export const addComment = async (req, res) => {
  const { paper, submission, error } = await findSubmission(req.params.id, req.params.subId);
  if (error) return res.status(404).json({ message: error });

  const { reviewer, comment } = req.body;
  submission.comments.push({ reviewer, comment });
  await paper.save();

  res.status(201).json(submission.comments[submission.comments.length - 1]);
};

export const updateComment = async (req, res) => {
  const { paper, submission, error } = await findSubmission(req.params.id, req.params.subId);
  if (error) return res.status(404).json({ message: error });

  const item = submission.comments.id(req.params.commentId);
  if (!item) return res.status(404).json({ message: "Comment not found" });

  const { response, status } = req.body;
  if (response !== undefined) item.response = response;
  if (status !== undefined) item.status = status;

  if (item.status !== "pending" && !item.response.trim()) {
    return res
      .status(400)
      .json({ message: "A response is required before marking a comment addressed or rebutted" });
  }

  await paper.save();
  res.json(item);
};