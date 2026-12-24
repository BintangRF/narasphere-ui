import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import { Button, Input, Card } from "../src";

function App() {
  const [name, setName] = useState("");
  return (
    <div className="pg-page">
      <style>{`.pg-page { width: 92vw; margin: 5vh auto; } @media (min-width: 48rem) { .pg-page { width: 40vw; } }`}</style>
      <h1>Narasphere UI Playground</h1>

      <h2>Button</h2>
      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
        <Button>Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="danger">Danger</Button>
        <Button disabled>Disabled</Button>
      </div>

      <h2>Card + Input</h2>
      <Card
        title="Login"
        description="Masukkan username kamu"
        footer={
          <>
            <Button variant="outline">Batal</Button>
            <Button disabled={!name}>Submit</Button>
          </>
        }
      >
        <Input
          label="Username"
          placeholder="Enter username"
          value={name}
          onChange={(e) => setName(e.target.value)}
          hint="Minimal 3 karakter"
          error={
            name && name.length < 3 ? "Username terlalu pendek" : undefined
          }
        />
        <Input label="Disabled" placeholder="Tidak bisa diisi" disabled />
      </Card>
    </div>
  );
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
