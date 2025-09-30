import { useEffect, useState } from "react";
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd";
import { api } from "../api";
import TaskForm from "./TaskForm";

type Task = {
  id: string;
  title: string;
  description?: string;
  status: "to-do" | "in progress" | "blocked" | "done";
  assignedTo?: string | null;
  assignedUser?: { id: string; name: string | null; email: string };
};

type OptionUser = { id: string; name: string; email: string };

const columns: Task["status"][] = ["to-do", "in progress", "blocked", "done"];

export default function KanbanBoard() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<OptionUser[]>([]);
  const [deletingIds, setDeletingIds] = useState<Set<string>>(new Set());

  async function loadTasks() {
    const data = await api.tasks.list(); // backend returnerar redan små bokstäver + assignedUser
    setTasks(data);
    setLoading(false);
  }

  useEffect(() => {
    loadTasks();
    (async () => {
      try {
        const opts = await api.users.options();
        setUsers(opts);
      } catch (e) {
        console.error("Kunde inte ladda user options:", e);
      }
    })();
  }, []);

  async function handleDragEnd(result: DropResult) {
    if (!result.destination) return;

    const taskId = result.draggableId;
    const newStatus = result.destination.droppableId as Task["status"];

    // Optimistiskt i UI
    setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t)));

    try {
      await api.tasks.update(taskId, { status: newStatus }); // små bokstäver → backend mappar
    } catch (err) {
      console.error("Kunde inte uppdatera task:", err);
      await loadTasks();
    }
  }

  function handleDelete(id: string) {
    setDeletingIds((prev) => new Set(prev).add(id));
    window.setTimeout(async () => {
      setTasks((curr) => curr.filter((t) => t.id !== id));
      setDeletingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      try {
        await api.tasks.remove(id);
      } catch (err) {
        console.error("Kunde inte ta bort task:", err);
        await loadTasks();
      }
    }, 250);
  }

  async function handleAssign(taskId: string, userId: string) {
    // tomt => null
    const assignedTo = userId || null;

    // Optimistiskt
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              assignedTo,
              assignedUser:
                users.find((u) => u.id === userId) || assignedTo === null
                  ? assignedTo === null
                    ? undefined
                    : { id: userId, name: users.find((u) => u.id === userId)?.name || null, email: users.find((u) => u.id === userId)?.email || "" }
                  : t.assignedUser,
            }
          : t
      )
    );

    try {
      await api.tasks.update(taskId, { assignedTo }); // backend validerar id/null
      await loadTasks(); // för att få fräscht assignedUser-objekt från servern
    } catch (err) {
      console.error("Kunde inte uppdatera assignedTo:", err);
      await loadTasks();
    }
  }

  if (loading) return <p>Laddar tasks...</p>;

  return (
    <div>
      {/* inlined CSS för delete-animationen */}
      <style>{`
        .task-card {
          background: white;
          border-radius: 4px;
          box-shadow: 0 1px 2px rgba(0,0,0,0.2);
          padding: 12px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          transition: opacity 250ms ease, transform 250ms ease;
        }
        .task-card.deleting {
          opacity: 0;
          transform: translateX(80px);
          pointer-events: none;
        }
      `}</style>

      <TaskForm onCreate={loadTasks} />

      <DragDropContext onDragEnd={handleDragEnd}>
        <div style={{ display: "flex", gap: 16, alignItems: "flex-start", marginTop: 20 }}>
          {columns.map((col) => (
            <Droppable droppableId={col} key={col}>
              {(provided) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  style={{
                    background: "#f4f4f4",
                    padding: 8,
                    width: 280,
                    minHeight: 420,
                    borderRadius: 8,
                  }}
                >
                  <h3 style={{ textTransform: "capitalize" }}>{col}</h3>

                  {tasks
                    .filter((t) => t.status === col)
                    .map((task, index) => {
                      const isDeleting = deletingIds.has(task.id);
                      return (
                        <Draggable draggableId={task.id} index={index} key={task.id}>
                          {(provided) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              style={{
                                ...provided.draggableProps.style,
                                marginBottom: 8,
                              }}
                            >
                              <div className={`task-card ${isDeleting ? "deleting" : ""}`}>
                                <div style={{ flex: 1, paddingRight: 8 }}>
                                  <strong>{task.title}</strong>
                                  {task.description && (
                                    <p style={{ fontSize: "0.9em", margin: "4px 0 8px" }}>{task.description}</p>
                                  )}
                                  <div style={{ fontSize: 12, opacity: 0.8 }}>
                                    {task.assignedUser ? (
                                      <>Tilldelad: {task.assignedUser.name || task.assignedUser.email}</>
                                    ) : (
                                      <>Inte tilldelad</>
                                    )}
                                  </div>

                                  {/* Byt assignee */}
                                  <div style={{ marginTop: 6 }}>
                                    <select
                                      value={task.assignedTo ?? ""}
                                      onChange={(e) => handleAssign(task.id, e.target.value)}
                                    >
                                      <option value="">(Ingen)</option>
                                      {users.map((u) => (
                                        <option key={u.id} value={u.id}>
                                          {u.name || u.email} ({u.email})
                                        </option>
                                      ))}
                                    </select>
                                  </div>
                                </div>

                                {task.status === "done" && (
                                  <button
                                    onClick={() => handleDelete(task.id)}
                                    style={{
                                      marginLeft: 8,
                                      background: "transparent",
                                      border: "none",
                                      cursor: "pointer",
                                      fontWeight: "bold",
                                      color: "red",
                                    }}
                                    title="Ta bort task"
                                  >
                                    ❌
                                  </button>
                                )}
                              </div>
                            </div>
                          )}
                        </Draggable>
                      );
                    })}

                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          ))}
        </div>
      </DragDropContext>
    </div>
  );
}
