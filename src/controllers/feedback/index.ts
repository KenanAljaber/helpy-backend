import { Router } from "express";
import authMiddleware from "../../middleware/authMiddleware";
import {
  createFeedback,
  getFeedbackById,
  getFeedbacksByRecipientId,
  getFeedbacksByAuthorId,
  updateFeedback,
  deleteFeedback,
  getFeedbackStats,
  reportFeedback,
} from "./feedbackController";

const router = Router();

// All feedback routes require authentication
router.use(authMiddleware);

// Create new feedback
router.post("/", createFeedback);

// Get feedback by ID
router.get("/:id", getFeedbackById);

// Get feedbacks for a specific user (recipient)
router.get("/recipient/:recipientId", getFeedbacksByRecipientId);

// Get feedbacks written by a specific user (author)
router.get("/author/:authorId", getFeedbacksByAuthorId);

// Get feedback statistics for a user
router.get("/stats/:recipientId", getFeedbackStats);

// Update feedback
router.put("/:id", updateFeedback);

// Delete feedback
router.delete("/:id", deleteFeedback);

// Report feedback
router.post("/:id/report", reportFeedback);

export default router;
