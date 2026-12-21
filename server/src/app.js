import express from "express";
import cors from "cors";
import paperRoutes from "./routes/paperRoutes.js";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.use("/api/papers", paperRoutes);

export default app;