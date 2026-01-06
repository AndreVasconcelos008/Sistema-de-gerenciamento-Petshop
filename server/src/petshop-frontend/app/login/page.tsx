"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mensagem, setMensagem] = useState("");

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setMensagem("");

    const res = await fetch("http://localhost:3001/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();

    if (!res.ok) {
      setMensagem(data.error || "Erro no login");
      return;
    }

    localStorage.setItem("usuario", JSON.stringify(data.usuario));

    // ADMIN
    if (data.usuario.tag === "admin") {
      router.push("/admin");
      return;
    }

    // USUÁRIO COMUM → VERIFICA PET
    const petsRes = await fetch(
      `http://localhost:3001/pets/usuario/${data.usuario.name}`
    );
    const pets = await petsRes.json();

    if (pets.length === 0) {
      router.push("/pets");
    } else {
      router.push("/agendamentos");
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-100 text-gray-800">
      <form
        onSubmit={handleLogin}
        className="bg-white p-6 rounded shadow w-96 space-y-4"
      >
        <h1 className="text-xl font-bold text-center">Login</h1>

        <input
          className="w-full border p-2 rounded"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          className="w-full border p-2 rounded"
          placeholder="Senha"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {mensagem && (
          <p className="text-sm text-center text-red-600">{mensagem}</p>
        )}

        <button className="w-full bg-blue-600 text-white p-2 rounded">
          Entrar
        </button>
      </form>
    </main>
  );
}
