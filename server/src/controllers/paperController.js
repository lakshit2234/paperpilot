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
    { returnDocument: "after", runValidators: true }
  );
  if (!paper) return res.status(404).json({ message: "Paper not found" });
  res.json(paper);
};

export const deletePaper = async (req, res) => {
  const paper = await Paper.findByIdAndDelete(req.params.id);
  if (!paper) return res.status(404).json({ message: "Paper not found" });
  res.json({ message: "Paper deleted" });
};

export const getStats = async (req, res) => {
  const papers = await Paper.find().select("title stage submissions").lean();

  const byStage = {};
  let totalSubmissions = 0;
  let accepted = 0;
  let rejected = 0;
  let pendingComments = 0;
  const upcoming = [];
  const now = Date.now();

  for (const p of papers) {
    byStage[p.stage] = (byStage[p.stage] || 0) + 1;
    for (const s of p.submissions || []) {
      totalSubmissions += 1;
      if (s.status === "accepted") accepted += 1;
      if (s.status === "rejected") rejected += 1;
      for (const c of s.comments || []) {
        if (c.status === "pending") pendingComments += 1;
      }
      if (s.deadline && ["revision", "under_review"].includes(s.status)) {
        upcoming.push({
          paperId: p._id,
          title: p.title,
          venue: s.venue,
          deadline: s.deadline,
          daysLeft: Math.ceil((new Date(s.deadline).getTime() - now) / 86400000),
        });
      }
    }
  }

  upcoming.sort((a, b) => new Date(a.deadline) - new Date(b.deadline));
  const decided = accepted + rejected;

  res.json({
    totalPapers: papers.length,
    totalSubmissions,
    byStage,
    pendingComments,
    acceptanceRate: decided ? Math.round((accepted / decided) * 100) : null,
    upcomingDeadlines: upcoming.slice(0, 5),
  });
};