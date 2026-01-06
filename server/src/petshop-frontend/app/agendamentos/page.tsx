"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Servico = {
  id: number;
  name: string;
};

type Agendamento = {
  id: number;
  servico: string;
  status: string;
  agendamento: string;
};

type Pet = {
  id: number;
  nome: string;
};

export default function AgendamentosPage() {
  const router = useRouter();

  const [usuario, setUsuario] = useState<any>(null);
  const [pets, setPets] = useState<Pet[]>([]);
  const [servicos, setServicos] = useState<Servico[]>([]);
  const [agendamentos, setAgendamentos] = useState<Agendamento[]>([]);

  const [petId, setPetId] = useState("");
  const [servicoId, setServicoId] = useState("");
  const [dataHora, setDataHora] = useState("");
  const [mensagem, setMensagem] = useState("");

  // ===============================
  // INIT
  // ===============================
  useEffect(() => {
    const user = localStorage.getItem("usuario");

    if (!user) {
      router.push("/login");
      return;
    }

    const parsed = JSON.parse(user);
    setUsuario(parsed);

    carregarPets(parsed.name);
    carregarServicos();
    carregarAgendamentos(parsed.id);
  }, [router]);

  // ===============================
  // LOADERS
  // ===============================
  async function carregarPets(dono: string) {
    const res = await fetch(`http://localhost:3001/pets/usuario/${dono}`);
    const data = await res.json();

    if (data.length === 0) {
      alert("Cadastre um pet antes de agendar um serviço.");
      router.push("/pets");
      return;
    }

    setPets(data);
  }

  async function carregarServicos() {
    const res = await fetch("http://localhost:3001/servicos");
    const data = await res.json();
    setServicos(data);
  }

  async function carregarAgendamentos(userId: number) {
    const res = await fetch(
      `http://localhost:3001/pedidos/usuario/${userId}`
    );
    const data = await res.json();
    setAgendamentos(data);
  }

  // ===============================
  // CRIAR AGENDAMENTO
  // ===============================
  async function handleAgendar(e: React.FormEvent) {
    e.preventDefault();
    setMensagem("");

    const res = await fetch("http://localhost:3001/pedidos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        usuario_id: usuario.id,
        pet_id: Number(petId),
        servico_id: Number(servicoId),
        agendamento: dataHora,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      setMensagem(data.error || "Erro ao criar agendamento");
      return;
    }

    setMensagem("Agendamento criado com sucesso!");
    setPetId("");
    setServicoId("");
    setDataHora("");

    carregarAgendamentos(usuario.id);
  }

  // ===============================
  // CANCELAR AGENDAMENTO
  // ===============================
  async function cancelarAgendamento(id: number) {
    const confirmacao = confirm("Deseja realmente cancelar este agendamento?");
    if (!confirmacao) return;

    const res = await fetch(
      `http://localhost:3001/pedidos/${id}/cancelar`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ usuario_id: usuario.id }),
      }
    );

    const data = await res.json();

    if (!res.ok) {
      alert(data.error || "Erro ao cancelar");
      return;
    }

    alert("Agendamento cancelado com sucesso");
    carregarAgendamentos(usuario.id);
  }

  if (!usuario) return null;

  return (
    <main className="min-h-screen bg-gray-100 text-gray-800 p-6 flex flex-col items-center gap-6">
      {/* VOLTAR */}
      <button
        type="button"
        onClick={() => window.history.back()}
        className="self-start text-blue-600 underline text-sm"
      >
        ← Voltar
      </button>

      {/* NOVO AGENDAMENTO */}
      <form
        onSubmit={handleAgendar}
        className="bg-white p-6 rounded shadow w-96 space-y-4"
      >
        <h1 className="text-xl font-bold text-center text-gray-900">
          Novo Agendamento
        </h1>

        {/* PET */}
        <select
          className="w-full border p-2 rounded"
          value={petId}
          onChange={(e) => setPetId(e.target.value)}
          required
        >
          <option value="">Selecione o pet</option>
          {pets.map((p) => (
            <option key={p.id} value={p.id}>
              {p.nome}
            </option>
          ))}
        </select>

        {/* SERVIÇO */}
        <select
          className="w-full border p-2 rounded"
          value={servicoId}
          onChange={(e) => setServicoId(e.target.value)}
          required
        >
          <option value="">Selecione o serviço</option>
          {servicos.map((s) => (
            <option key={s.id} value={s.id}>
              {s.id} | {s.name}
            </option>
          ))}
        </select>

        {/* DATA */}
        <input
          type="datetime-local"
          className="w-full border p-2 rounded"
          value={dataHora}
          onChange={(e) => setDataHora(e.target.value)}
          required
        />

        {mensagem && (
          <p className="text-sm text-center text-blue-600">{mensagem}</p>
        )}

        <button className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700">
          Agendar
        </button>
      </form>

      {/* LISTAGEM */}
      <section className="bg-white p-4 rounded shadow w-96">
        <h2 className="font-bold mb-3 text-gray-900">Meus Agendamentos</h2>

        {agendamentos.length === 0 && (
          <p className="text-sm text-gray-600">
            Nenhum agendamento encontrado.
          </p>
        )}

        <ul className="space-y-3">
          {agendamentos.map((a) => (
            <li key={a.id} className="border p-3 rounded text-sm">
              <p>
                <strong>Serviço:</strong> {a.servico}
              </p>
              <p>
                <strong>Data:</strong>{" "}
                {new Date(a.agendamento).toLocaleString()}
              </p>
              <p>
                <strong>Status:</strong> {a.status}
              </p>

              {a.status === "Pendente" && (
                <button
                  onClick={() => cancelarAgendamento(a.id)}
                  className="mt-2 text-red-600 underline text-sm"
                >
                  Cancelar
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
