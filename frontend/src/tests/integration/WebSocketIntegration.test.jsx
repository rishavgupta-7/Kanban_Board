import { render, screen, fireEvent } from "@testing-library/react";
import { describe, test, expect, vi, beforeEach } from "vitest";
import { act } from "react";
import KanbanBoard from "../../components/KanbanBoard";

// ===============================
// 🔹 Mock Drag & Drop
// ===============================
vi.mock("@hello-pangea/dnd", () => ({
  DragDropContext: ({ children }) => <div>{children}</div>,
  Droppable: ({ children }) =>
    children({
      innerRef: () => {},
      droppableProps: {},
      placeholder: null
    }),
  Draggable: ({ children }) =>
    children({
      innerRef: () => {},
      draggableProps: { style: {} },
      dragHandleProps: {}
    })
}));

// ===============================
// 🔹 Mock socket.io-client
// ===============================
let socketEvents = {};
const mockEmit = vi.fn();

vi.mock("socket.io-client", () => ({
  io: () => ({
    on: (event, callback) => {
      socketEvents[event] = callback;
    },
    emit: mockEmit,
    off: vi.fn(),
    disconnect: vi.fn()
  })
}));

// ===============================
// 🔹 Integration Tests
// ===============================

describe("KanbanBoard Integration Tests", () => {

  beforeEach(() => {
    socketEvents = {};
    mockEmit.mockClear();

    // ✅ Fix for jsdom (File upload support)
    global.URL.createObjectURL = vi.fn(() => "mocked-url");
  });

  test("renders Kanban board title", () => {
    render(<KanbanBoard />);

    act(() => {
      socketEvents["sync:tasks"]([]);
    });

    expect(screen.getByText("🧩 Kanban Board")).toBeInTheDocument();
  });

  test("creates a task when Add Task clicked", () => {
    render(<KanbanBoard />);

    act(() => {
      socketEvents["sync:tasks"]([]);
    });

    const input = screen.getByPlaceholderText("Task title");
    fireEvent.change(input, { target: { value: "Test Task" } });
    fireEvent.click(screen.getByText("Add Task"));

    expect(mockEmit).toHaveBeenCalledWith("task:create", {
      title: "Test Task",
      priority: "medium",
      category: "feature"
    });
  });

  test("renders task from WebSocket sync", () => {
    render(<KanbanBoard />);

    act(() => {
      socketEvents["sync:tasks"]([
        {
          id: "1",
          title: "Synced Task",
          status: "todo",
          priority: "medium",
          category: "feature",
          attachments: []
        }
      ]);
    });

    expect(screen.getByText("Synced Task")).toBeInTheDocument();
  });

  test("updates task when Rename clicked", () => {
    render(<KanbanBoard />);

    act(() => {
      socketEvents["sync:tasks"]([
        {
          id: "1",
          title: "Old Task",
          status: "todo",
          priority: "medium",
          category: "feature",
          attachments: []
        }
      ]);
    });

    vi.spyOn(window, "prompt").mockReturnValue("Updated Task");

    fireEvent.click(screen.getByText("✏ Update"));

    expect(mockEmit).toHaveBeenCalledWith("task:update", {
      id: "1",
      title: "Updated Task",
      status: "todo",
      priority: "medium",
      category: "feature",
      attachments: []
    });
  });

  test("deletes task when Delete clicked", () => {
    render(<KanbanBoard />);

    act(() => {
      socketEvents["sync:tasks"]([
        {
          id: "1",
          title: "Delete Me",
          status: "todo",
          priority: "medium",
          category: "feature",
          attachments: []
        }
      ]);
    });

    fireEvent.click(screen.getByText("🗑 Delete"));

    expect(mockEmit).toHaveBeenCalledWith("task:delete", "1");
  });

  test("updates priority when dropdown changes", () => {
    render(<KanbanBoard />);

    act(() => {
      socketEvents["sync:tasks"]([
        {
          id: "1",
          title: "Priority Task",
          status: "todo",
          priority: "medium",
          category: "feature",
          attachments: []
        }
      ]);
    });

    const prioritySelect = screen.getByDisplayValue("medium");

    fireEvent.change(prioritySelect, { target: { value: "high" } });

    expect(mockEmit).toHaveBeenCalledWith("task:update", {
      id: "1",
      title: "Priority Task",
      status: "todo",
      priority: "high",
      category: "feature",
      attachments: []
    });
  });

  test("updates category when dropdown changes", () => {
    render(<KanbanBoard />);

    act(() => {
      socketEvents["sync:tasks"]([
        {
          id: "1",
          title: "Category Task",
          status: "todo",
          priority: "medium",
          category: "feature",
          attachments: []
        }
      ]);
    });

    const categorySelect = screen.getByDisplayValue("feature");

    fireEvent.change(categorySelect, { target: { value: "bug" } });

    expect(mockEmit).toHaveBeenCalledWith("task:update", {
      id: "1",
      title: "Category Task",
      status: "todo",
      priority: "medium",
      category: "bug",
      attachments: []
    });
  });

  test("uploads valid image file", () => {
    render(<KanbanBoard />);

    act(() => {
      socketEvents["sync:tasks"]([
        {
          id: "1",
          title: "Upload Task",
          status: "todo",
          priority: "medium",
          category: "feature",
          attachments: []
        }
      ]);
    });

    const file = new File(["dummy content"], "image.png", {
      type: "image/png"
    });

    const fileInput = document.querySelector("input[type='file']");
    expect(fileInput).toBeTruthy();

    fireEvent.change(fileInput, {
      target: { files: [file] }
    });

    expect(mockEmit).toHaveBeenCalledWith(
      "task:update",
      expect.objectContaining({
        id: "1",
        attachments: expect.any(Array)
      })
    );
  });

  test("rejects invalid file type", () => {
    render(<KanbanBoard />);

    act(() => {
      socketEvents["sync:tasks"]([
        {
          id: "1",
          title: "Upload Task",
          status: "todo",
          priority: "medium",
          category: "feature",
          attachments: []
        }
      ]);
    });

    const alertMock = vi.spyOn(window, "alert").mockImplementation(() => {});

    const file = new File(["dummy"], "file.txt", {
      type: "text/plain"
    });

    const fileInput = document.querySelector("input[type='file']");
    expect(fileInput).toBeTruthy();

    fireEvent.change(fileInput, {
      target: { files: [file] }
    });

    expect(alertMock).toHaveBeenCalledWith(
      "Only PNG, JPG, and PDF files allowed"
    );

    alertMock.mockRestore();
  });

});
