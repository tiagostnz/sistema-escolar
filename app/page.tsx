"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [matricula, setMatricula] = useState("");
  const [nome, setNome] = useState("");
  const [erro, setErro] = useState("");

  function login() {
    if (!/^\d{6}$/.test(matricula)) {
      setErro("Matrícula deve ter 6 números");
      return;
    }
    if (!nome.trim()) {
      setErro("Informe seu nome");
      return;
    }
    setErro("");
    localStorage.setItem("aluno", JSON.stringify({ nome, matricula }));
    router.push("/dashboard/notas");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-100">
      <div className="w-80 rounded-lg bg-white p-6 shadow">
        <h1 className="mb-4 text-xl font-bold">Login do Aluno</h1>
        <input
          placeholder="Matrícula (6 dígitos)"
          value={matricula}
          onChange={(e) => setMatricula(e.target.value)}
          maxLength={6}
          className="mb-3 w-full rounded border p-2"
        />
        <input
          placeholder="Nome do aluno"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          className="mb-3 w-full rounded border p-2"
        />
        {erro && <p className="mb-2 text-sm text-red-500">{erro}</p>}
        <button
          onClick={login}
          className="w-full rounded bg-blue-600 p-2 text-white hover:bg-blue-700"
        >
          Entrar
        </button>
      </div>
    </div>
  );
}
