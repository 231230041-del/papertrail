"use client";
import { useState } from "react";

export default function Status() {
  const [message, setMessage] = useState("");
  async function check(data: FormData) {
    const res = await fetch("/api/status", { method: "POST", body: JSON.stringify(Object.fromEntries(data)) });
    setMessage((await res.json()).message);
  }
  return (
    <main>
      <h1>Track your order</h1>
      <form action={check}>
        <input name="reference" placeholder="Order reference" required />
        <input name="email" type="email" placeholder="Email" required />
        <button>Check</button>
      </form>
      <p>{message}</p>
    </main>
  );
}
