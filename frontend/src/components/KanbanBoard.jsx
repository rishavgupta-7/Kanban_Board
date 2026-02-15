import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import {
  DragDropContext,
  Droppable,
  Draggable
} from "@hello-pangea/dnd";

const PRIORITIES = ["low", "medium", "high"];
const CATEGORIES = ["bug", "feature", "enhancement"];

export default function KanbanBoard() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(true);

  const socketRef = useRef(null);

  useEffect(() => {
    socketRef.current = io("http://localhost:5000");
    const socket = socketRef.current;

    socket.on("sync:tasks", (serverTasks) => {
      setTasks(serverTasks);
      setLoading(false);
    });

    socket.on("task:created", (task) => {
      setTasks((prev) => [...prev, task]);
    });

    socket.on("task:updated", (updated) => {
      setTasks((prev) =>
        prev.map((t) => (t.id === updated.id ? updated : t))
      );
    });

    socket.on("task:moved", ({ id, status }) => {
      setTasks((prev) =>
        prev.map((t) => (t.id === id ? { ...t, status } : t))
      );
    });

    // ✅ Delete listener (important)
    socket.on("task:deleted", (id) => {
      setTasks((prev) => prev.filter((t) => t.id !== id));
    });

    return () => {
      socket.off();
      socket.disconnect();
    };
  }, []);

  const createTask = () => {
    if (!title.trim()) return;

    socketRef.current.emit("task:create", {
      title,
      priority: "medium",
      category: "feature"
    });

    setTitle("");
  };

  const updateTask = (updatedTask) => {
    socketRef.current.emit("task:update", updatedTask);
  };

  const deleteTask = (id) => {
    socketRef.current.emit("task:delete", id);
  };

  const onDragEnd = (result) => {
    if (!result.destination) return;

    socketRef.current.emit("task:move", {
      id: result.draggableId,
      status: result.destination.droppableId
    });
  };

  if (loading) return <p>Loading tasks...</p>;

  return (
    <div style={{ padding: "20px" }}>
      <h1>🧩 Kanban Board</h1>

      <input
        placeholder="Task title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <button onClick={createTask}>Add Task</button>

      <DragDropContext onDragEnd={onDragEnd}>
        <div style={{ display: "flex", gap: "20px", marginTop: "20px" }}>
          {["todo", "in-progress", "done"].map((status) => (
            <Column
              key={status}
              status={status}
              tasks={tasks.filter((t) => t.status === status)}
              onUpdate={updateTask}
              onDelete={deleteTask}
            />
          ))}
        </div>
      </DragDropContext>
    </div>
  );
}

function Column({ status, tasks, onUpdate, onDelete }) {
  const handleFileUpload = (task, file) => {
    if (!file) return;

    const allowedTypes = [
      "image/png",
      "image/jpeg",
      "application/pdf"
    ];

    if (!allowedTypes.includes(file.type)) {
      alert("Only PNG, JPG, and PDF files allowed");
      return;
    }

    const fileUrl = URL.createObjectURL(file);

    const updatedTask = {
      ...task,
      attachments: [
        ...(task.attachments || []),
        {
          name: file.name,
          url: fileUrl,
          type: file.type
        }
      ]
    };

    onUpdate(updatedTask);
  };

  return (
    <Droppable droppableId={status}>
      {(provided) => (
        <div
          ref={provided.innerRef}
          {...provided.droppableProps}
          style={{
            width: "260px",
            minHeight: "300px",
            border: "1px solid #ccc",
            padding: "10px"
          }}
        >
          <h3>{status.toUpperCase()}</h3>

          {tasks.map((task, index) => (
            <Draggable key={task.id} draggableId={task.id} index={index}>
              {(provided) => (
                <div
                  ref={provided.innerRef}
                  {...provided.draggableProps}
                  {...provided.dragHandleProps}
                  style={{
                    border: "1px solid #999",
                    padding: "8px",
                    marginBottom: "8px",
                    background: "#fff",
                    ...provided.draggableProps.style
                  }}
                >
                  {/* Title + Buttons */}
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center"
                    }}
                  >
                    <strong>{task.title}</strong>

                    <div>
                      <button
                        style={{ marginRight: "5px" }}
                        onClick={() => {
                          const newTitle = prompt(
                            "Update task title:",
                            task.title
                          );
                          if (newTitle && newTitle.trim()) {
                            onUpdate({ ...task, title: newTitle });
                          }
                        }}
                      >
                        ✏ Update
                      </button>

                      <button
                        style={{ color: "red" }}
                        onClick={() => onDelete(task.id)}
                      >
                        🗑 Delete
                      </button>
                    </div>
                  </div>

                  {/* Priority */}
                  <div>
                    <label>Priority: </label>
                    <select
                      value={task.priority}
                      onChange={(e) =>
                        onUpdate({ ...task, priority: e.target.value })
                      }
                    >
                      {PRIORITIES.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Category */}
                  <div>
                    <label>Category: </label>
                    <select
                      value={task.category}
                      onChange={(e) =>
                        onUpdate({ ...task, category: e.target.value })
                      }
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* File Upload */}
                  <div style={{ marginTop: "6px" }}>
                    <input
                      type="file"
                      onChange={(e) =>
                        handleFileUpload(task, e.target.files[0])
                      }
                    />
                  </div>

                  {/* Attachments Preview */}
                  {task.attachments?.map((file, idx) => (
                    <div key={idx} style={{ marginTop: "6px" }}>
                      {file.type.startsWith("image/") ? (
                        <img
                          src={file.url}
                          alt={file.name}
                          width="100%"
                        />
                      ) : (
                        <p>📄 {file.name}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </Draggable>
          ))}

          {provided.placeholder}
        </div>
      )}
    </Droppable>
  );
}
