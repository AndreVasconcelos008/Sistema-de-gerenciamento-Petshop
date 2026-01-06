"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function PetsPage() {
  const router = useRouter();
  const [usuario, setUsuario] = useState<any>(null);

  const [nome, setNome] = useState("");
  const [especie, setEspecie] = useState("");
  const [raca, setRaca] = useState("");
  const [idade, setIdade] = useState("");
  const [mensagem, setMensagem] = useState("");

  useEffect(() => {
    const user = localStorage.getItem("usuario");
    if (!user) {
      router.push("/login");
      return;
    }
    setUsuario(JSON.parse(user));
  }, [router]);

  async function handleCadastrar(e: React.FormEvent) {
    e.preventDefault();
    setMensagem("");

    const res = await fetch("http://localhost:3001/pets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nome,
        especie,
        raca,
        idade: Number(idade),
        dono: usuario.name,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      setMensagem(data.error || "Erro ao cadastrar pet");
      return;
    }

    setMensagem("Pet cadastrado com sucesso!");
    setTimeout(() => router.push("/agendamentos"), 1000);
  }

  if (!usuario) return null;

  return (
    <main className="min-h-screen bg-gray-100 text-gray-800 flex items-center justify-center">
        <button
        type="button"
        onClick={() => window.history.back()}
        className="self-start text-blue-600 underline text-sm"
      >
        ← Voltar
      </button>
      <form
        onSubmit={handleCadastrar}
        className="bg-white p-6 rounded shadow w-96 space-y-4"
      >
        <h1 className="text-xl font-bold text-center text-gray-900">
          Cadastre seu pet para continuar
        </h1>

        <input
          className="w-full border p-2 rounded"
          placeholder="Nome do pet"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          required
        />

        <input
          className="w-full border p-2 rounded"
          placeholder="Espécie"
          value={especie}
          onChange={(e) => setEspecie(e.target.value)}
          required
        />

        <input
          className="w-full border p-2 rounded"
          placeholder="Raça"
          value={raca}
          onChange={(e) => setRaca(e.target.value)}
          required
        />

        <input
          type="number"
          className="w-full border p-2 rounded"
          placeholder="Idade"
          value={idade}
          onChange={(e) => setIdade(e.target.value)}
          required
        />

        {mensagem && (
          <p className="text-center text-sm text-blue-600">{mensagem}</p>
        )}

        <button className="w-full bg-blue-600 text-white p-2 rounded">
          Cadastrar Pet
        </button>
      </form>
    </main>
  );
}
