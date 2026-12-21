import { Router } from "express";
import { addComment, updateComment } from "../controllers/commentController.js";
import { validateObjectId } from "../middleware/validateObjectId.js";

const router = Router({ mergeParams: true });

router.post("/", validateObjectId, addComment);
router.patch("/:commentId", validateObjectId, updateComment);

export default router;