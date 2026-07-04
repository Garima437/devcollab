import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchTasks, createTask, updateTaskStatus, deleteTask } from "../redux/slices/taskSlice";
import { fetchMessages } from "../redux/slices/messageSlice";
import { addMessage } from "../redux/slices/messageSlice";
import Navbar from "../components/Navbar";
import api from "../api/axios";
import socket from "../socket/socket";
import toast from "react-hot-toast";

const COLUMNS = ["todo", "inprogress", "done"];
const LABELS  = { todo: "To Do", inprogress: "In Progress", done: "Done" };

const ProjectPage = () => {
  const { id }     = useParams();
  const dispatch   = useDispatch();
  const navigate   = useNavigate();
  const { tasks }  = useSelector((state) => state.tasks);
  const { messages } = useSelector((state) => state.messages);
  const { user }   = useSelector((state) => state.auth);

  const [project,    setProject]    = useState(null);
  const [analytics,  setAnalytics]  = useState(null);
  const [showTask,   setShowTask]   = useState(false);
  const [activeTab,  setActiveTab]  = useState("board");
  const [chatInput,  setChatInput]  = useState("");
  const [taskForm,   setTaskForm]   = useState({
    title: "", description: "", priority: "medium", deadline: "",
  });

  useEffect(() => {
    loadProject();
    dispatch(fetchTasks(id));
    dispatch(fetchMessages(id));
    loadAnalytics();

    // Socket
    socket.connect();
    socket.emit("joinProject", id);
    socket.on("newMessage", (msg) => { dispatch(addMessage(msg)); });
    socket.on("taskStatusChanged", () => { dispatch(fetchTasks(id)); });

    return () => {
      socket.emit("leaveProject", id);
      socket.off("newMessage");
      socket.off("taskStatusChanged");
      socket.disconnect();
    };
  }, [id]);

  const loadProject = async () => {
    try {
      const res = await api.get(`/projects/${id}`);
      setProject(res.data);
    } catch {
      toast.error("Project not found");
      navigate("/");
    }
  };

  const loadAnalytics = async () => {
    try {
      const res = await api.get(`/analytics/${id}`);
      setAnalytics(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    const result = await dispatch(
      createTask({ ...taskForm, projectId: id })
    );
    if (createTask.fulfilled.match(result)) {
      toast.success("Task created!");
      setShowTask(false);
      setTaskForm({ title: "", description: "", priority: "medium", deadline: "" });
      loadAnalytics();
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    await dispatch(updateTaskStatus({ id: taskId, status: newStatus }));
    socket.emit("taskUpdated", { projectId: id, taskId, status: newStatus });
    loadAnalytics();
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm("Delete task?")) return;
    await dispatch(deleteTask(taskId));
    toast.success("Task deleted!");
    loadAnalytics();
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    socket.emit("sendMessage", {
      content:     chatInput,
      projectId:   id,
      senderId:    user?._id,
      senderName:  user?.name,
      senderAvatar: user?.avatar,
    });
    setChatInput("");
  };

  const tasksByStatus = (status) =>
    tasks.filter((t) => t.status === status);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-6 py-6">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={() => navigate("/")}
            className="text-gray-400 hover:text-gray-600"
          >
            ← Back
          </button>
          <h2 className="text-2xl font-bold text-gray-800">
            {project?.title || "Loading..."}
          </h2>
          <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
            {project?.status}
          </span>
        </div>

        {/* Analytics Bar */}
        {analytics && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {[
              { label: "Total Tasks",   value: analytics.tasks.total },
              { label: "Completed",     value: analytics.tasks.done },
              { label: "In Progress",   value: analytics.tasks.inProgress },
              { label: "Completion",    value: analytics.tasks.completionRate },
            ].map((s) => (
              <div key={s.label} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                <p className="text-xs text-gray-500">{s.label}</p>
                <p className="text-2xl font-bold text-gray-800 mt-1">{s.value}</p>
              </div>
            ))}
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {["board", "chat"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-2 rounded-lg font-medium text-sm transition ${
                activeTab === tab
                  ? "bg-blue-600 text-white"
                  : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
              }`}
            >
              {tab === "board" ? "📋 Board" : "💬 Chat"}
            </button>
          ))}
        </div>

        {/* KANBAN BOARD */}
        {activeTab === "board" && (
          <>
            <div className="flex justify-end mb-4">
              <button
                onClick={() => setShowTask(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700"
              >
                + Add Task
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {COLUMNS.map((col) => (
                <div key={col} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-gray-700">{LABELS[col]}</h3>
                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                      {tasksByStatus(col).length}
                    </span>
                  </div>

                  <div className="space-y-3">
                    {tasksByStatus(col).map((task) => (
                      <div
                        key={task._id}
                        className="border border-gray-100 rounded-lg p-3 hover:shadow-sm transition"
                      >
                        <p className="font-medium text-gray-800 text-sm mb-1">
                          {task.title}
                        </p>
                        {task.description && (
                          <p className="text-xs text-gray-400 mb-2 line-clamp-2">
                            {task.description}
                          </p>
                        )}
                        <div className="flex items-center justify-between">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                            task.priority === "high"
                              ? "bg-red-100 text-red-600"
                              : task.priority === "medium"
                              ? "bg-yellow-100 text-yellow-600"
                              : "bg-green-100 text-green-600"
                          }`}>
                            {task.priority}
                          </span>
                          <div className="flex gap-1">
                            <select
                              value={task.status}
                              onChange={(e) =>
                                handleStatusChange(task._id, e.target.value)
                              }
                              className="text-xs border border-gray-200 rounded px-1 py-0.5"
                            >
                              <option value="todo">To Do</option>
                              <option value="inprogress">In Progress</option>
                              <option value="done">Done</option>
                            </select>
                            <button
                              onClick={() => handleDeleteTask(task._id)}
                              className="text-xs text-red-400 hover:text-red-600 px-1"
                            >
                              ✕
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}

                    {tasksByStatus(col).length === 0 && (
                      <p className="text-center text-gray-300 text-sm py-4">
                        No tasks
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* CHAT */}
        {activeTab === "chat" && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col h-[500px]">
            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.length === 0 ? (
                <p className="text-center text-gray-300 mt-20">
                  No messages yet — start the conversation!
                </p>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg._id}
                    className={`flex gap-3 ${
                      msg.sender?._id === user?._id ? "flex-row-reverse" : ""
                    }`}
                  >
                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-xs flex-shrink-0">
                      {msg.sender?.name?.[0]?.toUpperCase() || "U"}
                    </div>
                    <div className={`max-w-xs ${
                      msg.sender?._id === user?._id ? "items-end" : "items-start"
                    } flex flex-col`}>
                      <p className="text-xs text-gray-400 mb-1">
                        {msg.sender?.name}
                      </p>
                      <div className={`px-3 py-2 rounded-xl text-sm ${
                        msg.sender?._id === user?._id
                          ? "bg-blue-600 text-white"
                          : "bg-gray-100 text-gray-800"
                      }`}>
                        {msg.content}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Input */}
            <form
              onSubmit={handleSendMessage}
              className="border-t border-gray-100 p-4 flex gap-3"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 border border-gray-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="submit"
                className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700"
              >
                Send
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Create Task Modal */}
      {showTask && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-xl">
            <h3 className="text-lg font-bold text-gray-800 mb-4">New Task</h3>
            <form onSubmit={handleCreateTask} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Title
                </label>
                <input
                  type="text"
                  value={taskForm.title}
                  onChange={(e) =>
                    setTaskForm({ ...taskForm, title: e.target.value })
                  }
                  placeholder="Task name"
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  value={taskForm.description}
                  onChange={(e) =>
                    setTaskForm({ ...taskForm, description: e.target.value })
                  }
                  rows={2}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Priority
                </label>
                <select
                  value={taskForm.priority}
                  onChange={(e) =>
                    setTaskForm({ ...taskForm, priority: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Deadline
                </label>
                <input
                  type="date"
                  value={taskForm.deadline}
                  onChange={(e) =>
                    setTaskForm({ ...taskForm, deadline: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowTask(false)}
                  className="flex-1 border border-gray-300 text-gray-600 py-2 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectPage;