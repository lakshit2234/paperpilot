import express from "express";
import cors from "cors";
import paperRoutes from "./routes/paperRoutes.js";
import submissionRoutes from "./routes/submissionRoutes.js";
import commentRoutes from "./routes/commentRoutes.js";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.use("/api/papers", paperRoutes);
app.use("/api/papers/:id/submissions/:subId/comments", commentRoutes);
app.use("/api/papers/:id/submissions", submissionRoutes);

export default app;