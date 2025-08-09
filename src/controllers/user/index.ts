import { Router } from "express";
import authMiddleware from "../../middleware/authMiddleware";
import {
  getAllUsers,
  getUserById,
  getNearbyUsers,
  updateUser,
  deleteUser,
  getUserProfile,
} from "./userController";

const router = Router();

// All user routes require authentication
router.use(authMiddleware);

// User routes
router.get("/", getAllUsers);
router.get("/nearby", getNearbyUsers);
router.get("/profile", getUserProfile);
router.get("/:id", getUserById);
router.put("/:id", updateUser);
router.delete("/:id", deleteUser);

export default router;
