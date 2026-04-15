"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";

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
    <div className="flex flex-1 items-center justify-center bg-black">
      <div className="w-80 rounded-lg bg-zinc-900 p-6 shadow-lg ring-1 ring-yellow-400/30">
        <h1 className="mb-4 text-2xl font-extrabold tracking-wide text-yellow-400 drop-shadow">
          Login do Aluno
        </h1>
        <Input
          placeholder="Matrícula (6 dígitos)"
          value={matricula}
          onChange={(e) => setMatricula(e.target.value)}
          maxLength={6}
          className="mb-3 w-full border-zinc-700 bg-zinc-800 text-white placeholder-zinc-400"
        />
        <Input
          placeholder="Nome do aluno"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          className="mb-3 w-full border-zinc-700 bg-zinc-800 text-white placeholder-zinc-400"
        />
        {erro && <p className="mb-2 text-sm text-red-400">{erro}</p>}
        <Button onClick={login} className="w-full p-2 font-semibold">
          Entrar
        </Button>
      </div>
    </div>
  );
}
