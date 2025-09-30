import { useAuth } from "./auth";
import Login from "./components/Login";
import Register from "./components/Register";
import KanbanBoard from "./components/KanbanBoard";
import UsersAdmin from "./components/UsersAdmin";
import { useState } from "react";

export default function App() {
  const { user, logout } = useAuth();
  const [showRegister, setShowRegister] = useState(false);

  return (
    <div style={{ padding: 20 }}>
      <h1>Trullo client</h1>

      {user ? (
        <>
          <p>
            Inloggad som {user.email} ({user.role})
          </p>
          <button onClick={logout}>Logga ut</button>
          <KanbanBoard />
          {user.role === "ADMIN" && <UsersAdmin />}
        </>
      ) : showRegister ? (
        <>
          <Register onSwitch={() => setShowRegister(false)} />
          <p>
            Har du redan ett konto?{" "}
            <button onClick={() => setShowRegister(false)}>Logga in</button>
          </p>
        </>
      ) : (
        <>
          <Login />
          <p>
            Ny här?{" "}
            <button onClick={() => setShowRegister(true)}>Registrera dig</button>
          </p>
        </>
      )}
    </div>
  );
}
