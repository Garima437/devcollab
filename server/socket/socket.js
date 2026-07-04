import Message from "../models/Message.js";

export const initSocket = (io) => {
  io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    // Join project room
    socket.on("joinProject", (projectId) => {
      socket.join(projectId);
      console.log(`User joined project: ${projectId}`);
    });

    // Leave project room
    socket.on("leaveProject", (projectId) => {
      socket.leave(projectId);
      console.log(`User left project: ${projectId}`);
    });

    // Send message real-time
    socket.on("sendMessage", async (data) => {
      try {
        const { content, projectId, senderId, senderName, senderAvatar } = data;

        // Save to DB
        const message = await Message.create({
          content,
          sender:  senderId,
          project: projectId,
        });

        // Broadcast to all in room
        io.to(projectId).emit("newMessage", {
          _id:       message._id,
          content:   message.content,
          project:   projectId,
          createdAt: message.createdAt,
          sender: {
            _id:    senderId,
            name:   senderName,
            avatar: senderAvatar,
          },
        });
      } catch (error) {
        socket.emit("error", { message: error.message });
      }
    });

    // Task status update real-time
    socket.on("taskUpdated", (data) => {
      io.to(data.projectId).emit("taskStatusChanged", data);
    });

    // User online status
    socket.on("userOnline", (userId) => {
      socket.broadcast.emit("userStatus", { userId, isOnline: true });
    });

    socket.on("disconnect", () => {
      console.log("User disconnected:", socket.id);
      socket.broadcast.emit("userStatus", { isOnline: false });
    });
  });
};