import { Router } from "express";
import { addSubmission, updateSubmission } from "../controllers/submissionController.js";
import { validateObjectId } from "../middleware/validateObjectId.js";

const router = Router({ mergeParams: true });

router.post("/", validateObjectId, addSubmission);
router.patch("/:subId", validateObjectId, updateSubmission);

export default router;
