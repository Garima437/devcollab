import mongoose from "mongoose";

const projectSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, "Title is required"],
    trim: true,
  },
  description: {
    type: String,
    default: "",
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  members: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    role: { type: String, enum: ["admin", "member", "viewer"], default: "member" },
  }],
  status: {
    type: String,
    enum: ["active", "completed", "archived"],
    default: "active",
  },
}, { timestamps: true });

const Project = mongoose.model("Project", projectSchema);
export default Project;