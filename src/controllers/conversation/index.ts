import { Router } from "express";
import authMiddleware from "../../middleware/authMiddleware";
import {
  createConversation,
  getConversationById,
  getConversationsByUserId,
  getConversationByRequestId,
  getConversationByUsers,
  updateConversation,
  updateConversationStatus,
  deleteConversation,
  getAllConversations,
  getUnreadCount,
  resetUnreadCount,
} from "./conversationController";

const router = Router();

// All conversation routes require authentication
router.use(authMiddleware);

// Conversation routes
router.post("/", createConversation);
router.get("/:id", getConversationById);
router.get("/user/:userId", getConversationsByUserId);
router.get("/request/:requestId", getConversationByRequestId);
router.get("/users/:user1Id/:user2Id", getConversationByUsers);
router.put("/:id", updateConversation);
router.put("/:id/status", updateConversationStatus);
router.delete("/:id", deleteConversation);
router.get("/", getAllConversations);
router.get("/unread/:userId", getUnreadCount);
router.put("/:id/reset-unread", resetUnreadCount);

export default router;
