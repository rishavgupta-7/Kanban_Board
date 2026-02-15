const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const { v4: uuidv4 } = require("uuid");

const app = express();
app.use(express.json()); // ✅ Needed for reset endpoint

const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: "*" }
});

// 🔴 In-memory task store
let tasks = [];

/* ==============================
   ✅ RESET ENDPOINT (FOR E2E)
   ============================== */
app.post("/reset", (req, res) => {
  tasks = [];
  console.log("Tasks reset");
  res.status(200).json({ message: "Tasks reset" });
});

/* ==============================
   🔌 WebSocket Events
   ============================== */
io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // Send existing tasks to new client
  socket.emit("sync:tasks", tasks);

  // ==========================
  // CREATE TASK
  // ==========================
  socket.on("task:create", (data) => {
    const task = {
      id: uuidv4(),
      title: data.title,
      description: data.description || "",
      status: "todo",
      priority: data.priority || "medium",
      category: data.category || "feature",
      attachments: [],
      createdAt: new Date()
    };

    tasks.push(task);
    io.emit("task:created", task);
  });

  // ==========================
  // UPDATE TASK
  // ==========================
  socket.on("task:update", (updatedTask) => {
    tasks = tasks.map((task) =>
      task.id === updatedTask.id
        ? { ...task, ...updatedTask }
        : task
    );

    io.emit("task:updated", updatedTask);
  });

  // ==========================
  // MOVE TASK
  // ==========================
  socket.on("task:move", ({ id, status }) => {
    tasks = tasks.map((task) =>
      task.id === id ? { ...task, status } : task
    );

    io.emit("task:moved", { id, status });
  });

  // ==========================
  // DELETE TASK
  // ==========================
  socket.on("task:delete", (id) => {
    tasks = tasks.filter((task) => task.id !== id);
    io.emit("task:deleted", id);
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

server.listen(5000, () =>
  console.log("Server running on port 5000")
);
