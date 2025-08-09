import { Router } from "express";
import authMiddleware from "../../middleware/authMiddleware";
import {
  createReputation,
  getReputationByUserId,
  updateReputation,
  addPositiveRating,
  addNegativeRating,
  getReputationStats,
  getAllReputations,
  deleteReputation,
  getTopRatedUsers,
} from "./reputationController";

const router = Router();

// All reputation routes require authentication
router.use(authMiddleware);

router.post("/", createReputation);
router.get("/user/:userId", getReputationByUserId);
router.put("/user/:userId", updateReputation);
router.post("/user/:userId/positive", addPositiveRating);
router.post("/user/:userId/negative", addNegativeRating);
router.get("/user/:userId/stats", getReputationStats);
router.get("/", getAllReputations);
router.delete("/user/:userId", deleteReputation);
router.get("/top-rated", getTopRatedUsers);

export default router;

