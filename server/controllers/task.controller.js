import Task from "../models/Task.js";
import Project from "../models/Project.js";

// Helper — check project member
const isProjectMember = (project, userId) => {
  return project.members.some(
    (m) => m.user.toString() === userId.toString()
  );
};

// @POST /api/tasks — Create task
export const createTask = async (req, res) => {
  try {
    const { title, description, projectId, assignedTo, priority, deadline } = req.body;

    if (!title || !projectId) {
      return res.status(400).json({ message: "Title and projectId are required" });
    }

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    if (!isProjectMember(project, req.user._id)) {
      return res.status(403).json({ message: "Access denied" });
    }

    const task = await Task.create({
      title,
      description,
      project:    projectId,
      assignedTo: assignedTo || null,
      priority:   priority   || "medium",
      deadline:   deadline   || null,
    });

    const populated = await task.populate("assignedTo", "name email avatar");
    return res.status(201).json(populated);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @GET /api/tasks/:projectId — Get all tasks of a project
export const getTasksByProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    if (!isProjectMember(project, req.user._id)) {
      return res.status(403).json({ message: "Access denied" });
    }

    const tasks = await Task.find({ project: req.params.projectId })
      .populate("assignedTo", "name email avatar")
      .sort({ createdAt: -1 });

    return res.status(200).json(tasks);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @PUT /api/tasks/:id — Update task
export const updateTask = async (req, res) => {
  try {
    const { title, description, status, priority, assignedTo, deadline } = req.body;

    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    const project = await Project.findById(task.project);
    if (!isProjectMember(project, req.user._id)) {
      return res.status(403).json({ message: "Access denied" });
    }

    task.title       = title       || task.title;
    task.description = description || task.description;
    task.status      = status      || task.status;
    task.priority    = priority    || task.priority;
    task.assignedTo  = assignedTo  || task.assignedTo;
    task.deadline    = deadline    || task.deadline;

    await task.save();

    const populated = await task.populate("assignedTo", "name email avatar");
    return res.status(200).json(populated);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @PUT /api/tasks/:id/status — Update task status (Kanban)
export const updateTaskStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!["todo", "inprogress", "done"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    const project = await Project.findById(task.project);
    if (!isProjectMember(project, req.user._id)) {
      return res.status(403).json({ message: "Access denied" });
    }

    task.status = status;
    await task.save();

    return res.status(200).json(task);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @DELETE /api/tasks/:id — Delete task
export const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    const project = await Project.findById(task.project);

    // Only admin can delete
    const member = project.members.find(
      (m) => m.user.toString() === req.user._id.toString()
    );
    if (!member || member.role !== "admin") {
      return res.status(403).json({ message: "Only admin can delete tasks" });
    }

    await task.deleteOne();
    return res.status(200).json({ message: "Task deleted successfully" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};