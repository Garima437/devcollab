import Task from "../models/Task.js";
import Project from "../models/Project.js";
import Message from "../models/Message.js";

// @GET /api/analytics/:projectId
export const getProjectAnalytics = async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId)
      .populate("members.user", "name email avatar");

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    // Check member
    const isMember = project.members.some(
      (m) => m.user._id.toString() === req.user._id.toString()
    );
    if (!isMember) {
      return res.status(403).json({ message: "Access denied" });
    }

    // All tasks of project
    const tasks = await Task.find({ project: req.params.projectId })
      .populate("assignedTo", "name email avatar");

    // Task counts by status
    const totalTasks    = tasks.length;
    const todoTasks     = tasks.filter((t) => t.status === "todo").length;
    const inProgressTasks = tasks.filter((t) => t.status === "inprogress").length;
    const doneTasks     = tasks.filter((t) => t.status === "done").length;

    // Completion percentage
    const completionRate = totalTasks === 0
      ? 0
      : Math.round((doneTasks / totalTasks) * 100);

    // Task counts by priority
    const highPriority   = tasks.filter((t) => t.priority === "high").length;
    const mediumPriority = tasks.filter((t) => t.priority === "medium").length;
    const lowPriority    = tasks.filter((t) => t.priority === "low").length;

    // Per member task stats
    const memberStats = project.members.map((m) => {
      const memberTasks = tasks.filter(
        (t) => t.assignedTo &&
               t.assignedTo._id.toString() === m.user._id.toString()
      );
      return {
        user:       m.user,
        role:       m.role,
        totalTasks: memberTasks.length,
        done:       memberTasks.filter((t) => t.status === "done").length,
        inProgress: memberTasks.filter((t) => t.status === "inprogress").length,
        todo:       memberTasks.filter((t) => t.status === "todo").length,
      };
    });

    // Total messages
    const totalMessages = await Message.countDocuments({
      project: req.params.projectId,
    });

    // Overdue tasks
    const now = new Date();
    const overdueTasks = tasks.filter(
      (t) => t.deadline && new Date(t.deadline) < now && t.status !== "done"
    ).length;

    return res.status(200).json({
      project: {
        _id:         project._id,
        title:       project.title,
        status:      project.status,
        totalMembers: project.members.length,
      },
      tasks: {
        total:      totalTasks,
        todo:       todoTasks,
        inProgress: inProgressTasks,
        done:       doneTasks,
        overdue:    overdueTasks,
        completionRate: `${completionRate}%`,
      },
      priority: {
        high:   highPriority,
        medium: mediumPriority,
        low:    lowPriority,
      },
      totalMessages,
      memberStats,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};