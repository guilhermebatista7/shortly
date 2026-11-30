import { Link2, ShieldCheck, Zap } from "lucide-react";

export function App() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-6 bg-zinc-950 text-zinc-100">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="inline-flex items-center justify-center p-3 bg-indigo-500/10 rounded-2xl text-indigo-600">
          <Link2 className="w-10 h-10" />
        </div>
        
        <h1 className="text-3xl font-bold tracking-tight">Shortly</h1>
        <p className="text-zinc-400 text-sm">
          Plataforma de encurtamento de URLs, autenticação própria e analytics avançado.
        </p>

        <div className="grid grid-cols-2 gap-4 text-left">
          <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/50">
            <Zap className="w-5 h-5 text-amber-400 mb-2" />
            <h3 className="font-semibold text-sm">Rápido e Direto</h3>
            <p className="text-xs text-zinc-400 mt-1">Redirecionamento com baixa latência.</p>
          </div>
          <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/50">
            <ShieldCheck className="w-5 h-5 text-emerald-400 mb-2" />
            <h3 className="font-semibold text-sm">Seguro</h3>
            <p className="text-xs text-zinc-400 mt-1">Autenticação JWT em cookies HttpOnly.</p>
          </div>
        </div>
      </div>
    </div>
  );
}