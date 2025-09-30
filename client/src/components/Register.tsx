import { useState } from "react";
import { api } from "../api";

export default function Register({ onSwitch }: { onSwitch: () => void }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await api.register(name, email, password);
      setSuccess(true);
      setTimeout(onSwitch, 1000); // 👈 redirect till login efter 1s
    } catch (err: any) {
      setError(err.message || "Fel vid registrering");
    }
  }

  return (
    <form onSubmit={onSubmit} style={{ display: "grid", gap: 8, maxWidth: 320 }}>
      <h2>Registrera dig</h2>
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Namn"
        required
      />
      <input
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="E-post"
        required
      />
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Lösenord"
        minLength={8}
        required
      />
      {error && <div style={{ color: "red" }}>{error}</div>}
      {success && <div style={{ color: "green" }}>Konto skapat! Omdirigerar...</div>}
      <button>Skapa konto</button>
    </form>
  );
}
