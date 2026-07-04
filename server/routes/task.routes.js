import express from "express";
import {
  createTask,
  getTasksByProject,
  updateTask,
  updateTaskStatus,
  deleteTask,
} from "../controllers/task.controller.js";
import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(protect);

router.post("/",                  createTask);
router.get("/:projectId",         getTasksByProject);
router.put("/:id",                updateTask);
router.put("/:id/status",         updateTaskStatus);
router.delete("/:id",             deleteTask);

export default router;