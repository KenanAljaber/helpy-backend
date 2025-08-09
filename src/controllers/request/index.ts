import { Router } from "express";
import authMiddleware from "../../middleware/authMiddleware";
import {
  createRequest,
  getRequestById,
  getRequestsByRequesterId,
  getRequestsByHelperId,
  getNearbyRequests,
  updateRequestStatus,
  updateRequest,
  deleteRequest,
  getAllRequests,
  getRequestStats,
} from "./requestController";

const router = Router();

// All request routes require authentication
router.use(authMiddleware);

router.post("/", createRequest);
router.get("/:id", getRequestById);
router.get("/requester/:requesterId", getRequestsByRequesterId);
router.get("/helper/:helperId", getRequestsByHelperId);
router.get("/nearby", getNearbyRequests);
router.put("/:id/status", updateRequestStatus);
router.put("/:id", updateRequest);
router.delete("/:id", deleteRequest);
router.get("/", getAllRequests);
router.get("/stats/:userId", getRequestStats);

export default router;

