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

export const getPaperById = async (req, res) => {
  const paper = await Paper.findById(req.params.id);
  if (!paper) return res.status(404).json({ message: "Paper not found" });
  res.json(paper);
};

export const updatePaper = async (req, res) => {
  const { title, abstract, authors, keywords, stage } = req.body;
  const paper = await Paper.findByIdAndUpdate(
    req.params.id,
    { title, abstract, authors, keywords, stage },
    { new: true, runValidators: true }
  );
  if (!paper) return res.status(404).json({ message: "Paper not found" });
  res.json(paper);
};

export const deletePaper = async (req, res) => {
  const paper = await Paper.findByIdAndDelete(req.params.id);
  if (!paper) return res.status(404).json({ message: "Paper not found" });
  res.json({ message: "Paper deleted" });
};