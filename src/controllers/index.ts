import { Router } from "express";
import authRoutes from "./auth";
import reputationRoutes from "./reputation";
import requestRoutes from "./request";
import conversationRoutes from "./conversation/index";
import messageRoutes from "./message";
import userRoutes from "./user";
import feedbackRoutes from "./feedback";

export default (router: Router) => {
  router.use("/auth", authRoutes);
  router.use("/reputation", reputationRoutes);
  router.use("/request", requestRoutes);
  router.use("/conversation", conversationRoutes);
  router.use("/message", messageRoutes);
  router.use("/user", userRoutes);
  router.use("/feedback", feedbackRoutes);
};