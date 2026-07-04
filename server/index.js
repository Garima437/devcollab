import express      from "express";
import dotenv       from "dotenv";
import cors         from "cors";
import cookieParser from "cookie-parser";
import { createServer } from "http";
import { Server }   from "socket.io";
import connectDB    from "./config/db.js";
import authRoutes    from "./routes/auth.routes.js";
import projectRoutes from "./routes/project.routes.js";
import taskRoutes    from "./routes/task.routes.js";
import messageRoutes from "./routes/message.routes.js";
import { initSocket } from "./socket/socket.js";
import analyticsRoutes from "./routes/analytics.routes.js";

dotenv.config();
connectDB();

const app  = express();
const http = createServer(app);
const io   = new Server(http, {
  cors: { origin: process.env.CLIENT_URL, credentials: true }
});

app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.use("/api/auth",     authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/tasks",    taskRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/analytics", analyticsRoutes);

app.get("/", (req, res) => res.send("DevCollab API Running ✅"));

initSocket(io);

http.listen(process.env.PORT, () =>
  console.log(`Server running on port ${process.env.PORT} 🚀`)
);