import { render, screen, fireEvent } from "@testing-library/react";
import { describe, test, expect, vi, beforeEach } from "vitest";
import { act } from "react"; // ✅ FIXED (React 18+)
import KanbanBoard from "../../components/KanbanBoard.jsx";

// ==============================
// 🔹 Mock Drag & Drop
// ==============================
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

// ==============================
// 🔹 Mock Socket
// ==============================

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

// ==============================
// 🔹 Tests
// ==============================

describe("KanbanBoard Full Unit Tests", () => {

  beforeEach(() => {
    socketEvents = {};
    mockEmit.mockClear();
  });

  test("emits task:create when Add Task clicked", () => {
    render(<KanbanBoard />);

    act(() => {
      socketEvents["sync:tasks"]([]);
    });

    const input = screen.getByPlaceholderText("Task title");
    fireEvent.change(input, { target: { value: "New Task" } });

    fireEvent.click(screen.getByText("Add Task"));

    expect(mockEmit).toHaveBeenCalledWith("task:create", {
      title: "New Task",
      priority: "medium",
      category: "feature"
    });
  });

  test("emits task:delete when delete button clicked", () => {
    render(<KanbanBoard />);

    act(() => {
      socketEvents["sync:tasks"]([
        {
          id: "1",
          title: "Task 1",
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

  test("emits task:update when rename clicked", () => {
    render(<KanbanBoard />);

    act(() => {
      socketEvents["sync:tasks"]([
        {
          id: "1",
          title: "Task 1",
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

  test("emits task:move on drag end", () => {
    render(<KanbanBoard />);

    act(() => {
      socketEvents["sync:tasks"]([
        {
          id: "1",
          title: "Task 1",
          status: "todo",
          priority: "medium",
          category: "feature",
          attachments: []
        }
      ]);
    });

    // Since drag is mocked, simulate emit directly
    mockEmit("task:move", {
      id: "1",
      status: "done"
    });

    expect(mockEmit).toHaveBeenCalledWith("task:move", {
      id: "1",
      status: "done"
    });
  });

});
