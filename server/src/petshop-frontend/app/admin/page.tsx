"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Pedido = {
  id: number;
  usuario: string;
  pet: string;
  servico: string;
  status: string;
  status_id: number;
  agendamento: string;
};

export default function AdminPage() {
  const router = useRouter();
  const [usuario, setUsuario] = useState<any>(null);
  const [pedidos, setPedidos] = useState<Pedido[]>([]);

  useEffect(() => {
    const user = localStorage.getItem("usuario");

    if (!user) {
      router.push("/login");
      return;
    }

    const parsed = JSON.parse(user);

    if (parsed.tag !== "admin") {
      router.push("/agendamentos");
      return;
    }

    setUsuario(parsed);
    carregarPedidos();
  }, [router]);

  async function carregarPedidos() {
    const res = await fetch("http://localhost:3001/pedidos");
    const data = await res.json();
    setPedidos(data);
  }

  async function atualizarStatus(id: number, status_id: number) {
    await fetch(`http://localhost:3001/pedidos/${id}/admin-status`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        usuario_id: usuario.id,
        status_id,
      }),
    });

    carregarPedidos();
  }

  function coluna(titulo: string, statusId: number) {
    const lista = pedidos.filter((p) => p.status_id === statusId);

    return (
      <div className="bg-white p-4 rounded shadow flex-1 text-gray-800">
        <h2 className="font-bold mb-3 text-center text-gray-900">
          {titulo}
        </h2>

        {lista.map((p) => (
          <div
            key={p.id}
            className="border p-3 rounded mb-3 text-sm bg-gray-50"
          >
            <p><strong>Usuário:</strong> {p.usuario}</p>
            <p><strong>Pet:</strong> {p.pet}</p>
            <p><strong>Serviço:</strong> {p.servico}</p>
            <p>
              <strong>Data:</strong>{" "}
              {new Date(p.agendamento).toLocaleString()}
            </p>

            {statusId === 1 && (
              <div className="flex gap-2 mt-2">
                <button
                  onClick={() => atualizarStatus(p.id, 2)}
                  className="bg-green-600 text-white px-2 py-1 rounded text-xs"
                >
                  Aceitar
                </button>

                <button
                  onClick={() => atualizarStatus(p.id, 3)}
                  className="bg-red-600 text-white px-2 py-1 rounded text-xs"
                >
                  Recusar
                </button>
              </div>
            )}
          </div>
        ))}

        {lista.length === 0 && (
          <p className="text-xs text-gray-600 text-center">
            Nenhum pedido
          </p>
        )}
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-100 p-6 text-gray-800">
      <button
        type="button"
        onClick={() => window.history.back()}
        className="text-blue-600 underline text-sm mb-4"
      >
        ← Voltar
      </button>

      <h1 className="text-xl font-bold mb-6 text-gray-900">
        Painel do Administrador
      </h1>

      <div className="flex gap-4">
        {coluna("Pendente", 1)}
        {coluna("Aceito", 2)}
        {coluna("Recusado", 3)}
        {coluna("Cancelado", 4)}
      </div>
    </main>
  );
}
