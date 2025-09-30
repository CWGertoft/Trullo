import { useEffect, useState } from "react";
import { api } from "../api";

type User = {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
};

export default function UsersAdmin() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadUsers() {
    try {
      setLoading(true);
      const data = await api.users.list();
      setUsers(data);
    } catch (err: any) {
      setError(err.message || "Kunde inte ladda användare");
    } finally {
      setLoading(false);
    }
  }

  async function deleteUser(id: string) {
    if (!confirm("Är du säker på att du vill ta bort denna användare?")) return;
    try {
      await api.users.remove(id);
      await loadUsers();
    } catch (err: any) {
      alert(err.message || "Kunde inte ta bort användaren");
    }
  }

  useEffect(() => {
    loadUsers();
  }, []);

  if (loading) return <p>Laddar användare...</p>;
  if (error) return <p style={{ color: "red" }}>{error}</p>;

  return (
    <div style={{ marginTop: 40 }}>
      <h2>Användaradministration</h2>
      <table border={1} cellPadding={8}>
        <thead>
          <tr>
            <th>Namn</th>
            <th>E-post</th>
            <th>Roll</th>
            <th>Skapad</th>
            <th>Åtgärder</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td>{u.name}</td>
              <td>{u.email}</td>
              <td>{u.role}</td>
              <td>{new Date(u.createdAt).toLocaleDateString()}</td>
              <td>
                <button onClick={() => deleteUser(u.id)}>Ta bort</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
