import { useEffect, useState } from "react";
import { api } from "../api";

type OptionUser = { id: string; name: string | null; email: string };

export default function TaskForm({ onCreate }: { onCreate: () => void | Promise<void> }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [users, setUsers] = useState<OptionUser[]>([]);
  const [assignedTo, setAssignedTo] = useState<string | "">("");
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        setLoadingUsers(true);
        const opts = await api.users.options();
        setUsers(opts);
      } catch (e: any) {
        setError(e.message || "Kunde inte hämta användare");
      } finally {
        setLoadingUsers(false);
      }
    })();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await api.tasks.create({
        title,
        description,
        status: "to-do",                    
        assignedTo: assignedTo || null,      
      });
      setTitle("");
      setDescription("");
      setAssignedTo("");
      await onCreate();
    } catch (e: any) {
      setError(e.message || "Kunde inte skapa task");
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: "grid", gap: 8, maxWidth: 380 }}>
      <h3>Ny Task</h3>

      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Titel"
        required
      />

      <textarea
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Beskrivning"
        rows={3}
      />

      <label style={{ fontSize: 14 }}>
        Tilldela användare:
        <select
          value={assignedTo}
          onChange={(e) => setAssignedTo(e.target.value)}
          disabled={loadingUsers}
          style={{ display: "block", marginTop: 4, width: "100%" }}
        >
          <option value="">(Ingen)</option>
          {users.map((u) => (
            <option key={u.id} value={u.id}>
              {(u.name || u.email) + " (" + u.email + ")"}
            </option>
          ))}
        </select>
      </label>

      {error && <div style={{ color: "red" }}>{error}</div>}

      <button type="submit">Skapa</button>
    </form>
  );
}
