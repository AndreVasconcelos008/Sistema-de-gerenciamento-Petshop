"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function CadastroPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState("");

  async function handleCadastro(e: React.FormEvent) {
    e.preventDefault();
    setErro("");
    setMensagem("");

    try {
      const response = await fetch("http://localhost:3001/usuarios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          password,
          tag: "usuario", // 👈 usuário comum
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setErro(data.error || "Erro ao criar usuário");
        return;
      }

      setMensagem("Usuário criado com sucesso!");
      setName("");
      setEmail("");
      setPassword("");

      // redireciona após 1.5s
      setTimeout(() => {
        router.push("/login");
      }, 1500);
    } catch {
      setErro("Erro de conexão com o servidor");
    }
  }

  return (
    <main className="min-h-screen bg-gray-100 text-gray-800 flex items-center justify-center">
       <button
        type="button"
        onClick={() => window.history.back()}
        className="text-blue-600 underline text-sm hover:text-blue-800 mb-4"
      >
        ← Voltar
      </button>
      <form
        onSubmit={handleCadastro}
        className="bg-white p-6 rounded-lg shadow-md w-96 space-y-4"
      >
        <h1 className="text-xl font-bold text-gray-900 text-center">
          Criar Conta
        </h1>

        <input
          type="text"
          placeholder="Nome"
          className="w-full border border-gray-300 p-2 rounded
                     text-gray-900 placeholder-gray-500
                     focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <input
          type="email"
          placeholder="Email"
          className="w-full border border-gray-300 p-2 rounded
                     text-gray-900 placeholder-gray-500
                     focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Senha"
          className="w-full border border-gray-300 p-2 rounded
                     text-gray-900 placeholder-gray-500
                     focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {erro && (
          <p className="text-red-600 text-sm text-center">{erro}</p>
        )}

        {mensagem && (
          <p className="text-green-600 text-sm text-center">{mensagem}</p>
        )}

        <button
          type="submit"
          className="w-full bg-blue-600 text-white p-2 rounded
                     hover:bg-blue-700 transition"
        >
          Criar Conta
        </button>

        <p className="text-sm text-center text-gray-700">
          Já tem conta?{" "}
          <a href="/login" className="text-blue-600 underline">
            Entrar
          </a>
        </p>
      </form>
    </main>
  );
}
