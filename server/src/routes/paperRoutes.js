import { Router } from "express";
import { createPaper, getPapers } from "../controllers/paperController.js";

const router = Router();

router.route("/").get(getPapers).post(createPaper);

export default router;