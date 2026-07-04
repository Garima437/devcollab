import express from "express";
import {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
  addMember,
  removeMember,
} from "../controllers/project.controller.js";
import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

// All routes protected
router.use(protect);

router.post("/",                        createProject);
router.get("/",                         getProjects);
router.get("/:id",                      getProjectById);
router.put("/:id",                      updateProject);
router.delete("/:id",                   deleteProject);
router.post("/:id/members",             addMember);
router.delete("/:id/members/:userId",   removeMember);

export default router;