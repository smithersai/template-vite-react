import { useState } from "react";
import "./App.css";

export function App() {
  const [count, setCount] = useState(0);

  return (
    <main className="starter">
      <h1>template-vite-react</h1>
      <button type="button" onClick={() => setCount((c) => c + 1)}>
        Count: <span aria-live="polite" aria-atomic="true">{count}</span>
      </button>
    </main>
  );
}
