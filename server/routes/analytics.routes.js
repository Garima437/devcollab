import express from "express";
import { getProjectAnalytics } from "../controllers/analytics.controller.js";
import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(protect);

router.get("/:projectId", getProjectAnalytics);

export default router;