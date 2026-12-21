import Paper from "../models/Paper.js";

export const addSubmission = async (req, res) => {
  const paper = await Paper.findById(req.params.id);
  if (!paper) return res.status(404).json({ message: "Paper not found" });

  const { venue, submittedOn, deadline } = req.body;
  paper.submissions.push({ venue, submittedOn, deadline });
  await paper.save();

  res.status(201).json(paper.submissions[paper.submissions.length - 1]);
};

export const updateSubmission = async (req, res) => {
  const paper = await Paper.findById(req.params.id);
  if (!paper) return res.status(404).json({ message: "Paper not found" });

  const sub = paper.submissions.id(req.params.subId);
  if (!sub) return res.status(404).json({ message: "Submission not found" });

  const { venue, deadline, decisionOn, status } = req.body;
  if (venue      !== undefined) sub.venue      = venue;
  if (deadline   !== undefined) sub.deadline   = deadline;
  if (decisionOn !== undefined) sub.decisionOn = decisionOn;
  if (status     !== undefined) sub.status     = status;

  await paper.save();

  res.json(sub);
};
