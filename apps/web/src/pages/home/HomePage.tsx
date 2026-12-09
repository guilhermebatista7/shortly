import { Link } from "react-router-dom";
import { Link2, Lock, Calendar, QrCode, BarChart3, ArrowRight } from "lucide-react";

const features = [
  { icon: Link2, title: "Links Curtos", desc: "Gere códigos aleatórios ou personalizados." },
  { icon: Lock, title: "Proteção por Senha", desc: "Restrinja o acesso com senha criptografada." },
  { icon: Calendar, title: "Expiração Programada", desc: "Defina data limite para validade do link." },
  { icon: QrCode, title: "QR Code Instantâneo", desc: "Gere e compartilhe QR Codes na hora." },
  { icon: BarChart3, title: "Analytics Agregado", desc: "Acompanhe cliques, dispositivos e origens." },
];

export function HomePage() {
  return (
    <div className="flex flex-col">
      <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-16 flex flex-col items-center text-center space-y-12">
        <div className="max-w-2xl space-y-4">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
            Encurte, proteja e acompanhe seus links.
          </h1>
          <p className="text-zinc-400 text-base">
            Plataforma simples e segura para gerenciar URLs curtas com senha, validade e estatísticas de acesso.
          </p>
          <div className="pt-2 flex justify-center gap-3">
            <Link to="/dashboard" className="btn-primary w-auto inline-flex items-center gap-2">
              Começar agora <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 w-full text-left">
          {features.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="card-surface space-y-2">
              <Icon className="w-5 h-5 text-indigo-400" />
              <h3 className="font-semibold text-sm">{title}</h3>
              <p className="text-xs text-zinc-400">{desc}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}