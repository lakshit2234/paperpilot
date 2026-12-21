import { Router } from "express";
import {
  createPaper,
  getPapers,
  getPaperById,
  updatePaper,
  deletePaper,
  getStats,
} from "../controllers/paperController.js";
import { validateObjectId } from "../middleware/validateObjectId.js";

const router = Router();

router.route("/").get(getPapers).post(createPaper);
router.get("/stats", getStats); // must stay above "/:id"
router
  .route("/:id")
  .get(validateObjectId, getPaperById)
  .put(validateObjectId, updatePaper)
  .delete(validateObjectId, deletePaper);

export default router;