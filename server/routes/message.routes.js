import express from "express";
import {
  sendMessage,
  getMessages,
  deleteMessage,
} from "../controllers/message.controller.js";
import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(protect);

router.post("/",              sendMessage);
router.get("/:projectId",     getMessages);
router.delete("/:id",         deleteMessage);

export default router;