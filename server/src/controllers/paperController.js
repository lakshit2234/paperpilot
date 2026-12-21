import Paper from "../models/Paper.js";

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const createPaper = async (req, res) => {
  const { title, abstract, authors, keywords, stage } = req.body;
  const paper = await Paper.create({ title, abstract, authors, keywords, stage });
  res.status(201).json(paper);
};

export const getPapers = async (req, res) => {
  const { stage, q } = req.query;
  const filter = {};
  if (stage) filter.stage = stage;
  if (q) filter.title = { $regex: escapeRegex(q), $options: "i" };

  const papers = await Paper.find(filter).sort({ updatedAt: -1 });
  res.json(papers);
};