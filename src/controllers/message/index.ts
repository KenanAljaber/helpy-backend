import { Router } from "express";
import authMiddleware from "../../middleware/authMiddleware";
import {
  createMessage,
  getMessageById,
  getMessagesByConversationId,
  getMessagesByConversationIdPaginated,
  getMessagesBySenderId,
  getUnreadMessagesByConversationId,
  getUnreadMessagesByUserId,
  updateMessage,
  markMessageAsRead,
  markAllMessagesAsRead,
  deleteMessage,
  deleteMessagesByConversationId,
  getAllMessages,
  searchMessages,
  getMessageStats,
  getLastMessageByConversationId,
} from "./messageController";

const router = Router();

// All message routes require authentication
router.use(authMiddleware);

router.post("/", createMessage);
router.get("/:id", getMessageById);
router.get("/conversation/:conversationId", getMessagesByConversationId);
router.get("/conversation/:conversationId/paginated", getMessagesByConversationIdPaginated);
router.get("/sender/:senderId", getMessagesBySenderId);
router.get("/conversation/:conversationId/unread", getUnreadMessagesByConversationId);
router.get("/user/:userId/unread", getUnreadMessagesByUserId);
router.put("/:id", updateMessage);
router.put("/:id/read", markMessageAsRead);
router.put("/conversation/:conversationId/read-all", markAllMessagesAsRead);
router.delete("/:id", deleteMessage);
router.delete("/conversation/:conversationId", deleteMessagesByConversationId);
router.get("/", getAllMessages);
router.get("/search/:query", searchMessages);
router.get("/stats/:userId", getMessageStats);
router.get("/conversation/:conversationId/last", getLastMessageByConversationId);

export default router;

