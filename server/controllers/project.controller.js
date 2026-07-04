import Project from "../models/Project.js";

// @POST /api/projects — Create project
export const createProject = async (req, res) => {
  try {
    const { title, description } = req.body;

    if (!title) {
      return res.status(400).json({ message: "Title is required" });
    }

    const project = await Project.create({
      title,
      description,
      owner: req.user._id,
      members: [{ user: req.user._id, role: "admin" }],
    });

    return res.status(201).json(project);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @GET /api/projects — Get all projects of logged in user
export const getProjects = async (req, res) => {
  try {
    const projects = await Project.find({
      "members.user": req.user._id,
    })
      .populate("owner", "name email avatar")
      .populate("members.user", "name email avatar")
      .sort({ createdAt: -1 });

    return res.status(200).json(projects);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @GET /api/projects/:id — Get single project
export const getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate("owner", "name email avatar")
      .populate("members.user", "name email avatar");

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    // Check if user is member
    const isMember = project.members.some(
      (m) => m.user._id.toString() === req.user._id.toString()
    );
    if (!isMember) {
      return res.status(403).json({ message: "Access denied" });
    }

    return res.status(200).json(project);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @PUT /api/projects/:id — Update project
export const updateProject = async (req, res) => {
  try {
    const { title, description, status } = req.body;

    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    // Only owner or admin can update
    const member = project.members.find(
      (m) => m.user.toString() === req.user._id.toString()
    );
    if (!member || member.role !== "admin") {
      return res.status(403).json({ message: "Only admin can update project" });
    }

    project.title       = title       || project.title;
    project.description = description || project.description;
    project.status      = status      || project.status;

    await project.save();
    return res.status(200).json(project);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @DELETE /api/projects/:id — Delete project
export const deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    // Only owner can delete
    if (project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Only owner can delete project" });
    }

    await project.deleteOne();
    return res.status(200).json({ message: "Project deleted successfully" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @POST /api/projects/:id/members — Add member
export const addMember = async (req, res) => {
  try {
    const { userId, role } = req.body;

    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    // Only admin can add members
    const requestingMember = project.members.find(
      (m) => m.user.toString() === req.user._id.toString()
    );
    if (!requestingMember || requestingMember.role !== "admin") {
      return res.status(403).json({ message: "Only admin can add members" });
    }

    // Check already member
    const alreadyMember = project.members.find(
      (m) => m.user.toString() === userId
    );
    if (alreadyMember) {
      return res.status(400).json({ message: "User already a member" });
    }

    project.members.push({
      user: userId,
      role: role || "member",
    });

    await project.save();

    const updated = await Project.findById(req.params.id)
      .populate("members.user", "name email avatar");

    return res.status(200).json(updated);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @DELETE /api/projects/:id/members/:userId — Remove member
export const removeMember = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    // Only admin can remove
    const requestingMember = project.members.find(
      (m) => m.user.toString() === req.user._id.toString()
    );
    if (!requestingMember || requestingMember.role !== "admin") {
      return res.status(403).json({ message: "Only admin can remove members" });
    }

    // Cannot remove owner
    if (project.owner.toString() === req.params.userId) {
      return res.status(400).json({ message: "Cannot remove project owner" });
    }

    project.members = project.members.filter(
      (m) => m.user.toString() !== req.params.userId
    );

    await project.save();
    return res.status(200).json({ message: "Member removed successfully" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};