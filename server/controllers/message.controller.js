import Message from "../models/Message.js";
import Project from "../models/Project.js";

// @POST /api/messages — Send message
export const sendMessage = async (req, res) => {
  try {
    const { content, projectId } = req.body;

    if (!content || !projectId) {
      return res.status(400).json({ message: "Content and projectId are required" });
    }

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    // Check member
    const isMember = project.members.some(
      (m) => m.user.toString() === req.user._id.toString()
    );
    if (!isMember) {
      return res.status(403).json({ message: "Access denied" });
    }

    const message = await Message.create({
      content,
      sender:  req.user._id,
      project: projectId,
    });

    const populated = await message.populate("sender", "name email avatar");
    return res.status(201).json(populated);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @GET /api/messages/:projectId — Get all messages
export const getMessages = async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    const isMember = project.members.some(
      (m) => m.user.toString() === req.user._id.toString()
    );
    if (!isMember) {
      return res.status(403).json({ message: "Access denied" });
    }

    const messages = await Message.find({ project: req.params.projectId })
      .populate("sender", "name email avatar")
      .sort({ createdAt: 1 });

    return res.status(200).json(messages);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @DELETE /api/messages/:id — Delete message
export const deleteMessage = async (req, res) => {
  try {
    const message = await Message.findById(req.params.id);
    if (!message) {
      return res.status(404).json({ message: "Message not found" });
    }

    // Only sender can delete
    if (message.sender.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Only sender can delete message" });
    }

    await message.deleteOne();
    return res.status(200).json({ message: "Message deleted successfully" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};