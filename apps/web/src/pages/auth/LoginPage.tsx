import { useAuthStore } from "@/stores/useAuthSore";
import { Link2, X } from "lucide-react";
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

export function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const login = useAuthStore((s) => s.login);
    const navigate = useNavigate();

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError('');
        setSubmitting(true);
        try {
            await login(email, password);
            navigate("/dashboard");
        } catch (error) {
            setError(error instanceof Error ? error.message : 'Erro ao entrar');
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-zinc-950">
            <div className="w-full max-w-sm space-y-6 card-surface">

                <div className="flex items-center gap-2 justify-center text-indigo-400">
                    <Link2 className="w-6 h-6" />
                    <span className="text-xl font-bold text-zinc-100">Shortly</span>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {error && 
                        <div className="flex gap-1">
                            <p className="alert-error w-full">
                                {error} 
                            </p>
                            <span className="mt-2 text-red-400 hover:cursor-pointer hover:scale-105" onClick={() => setError('')}>
                                <X/>
                            </span>
                        </div>}
                    <div>
                        <label className="block text-xs text-zinc-400 mb-1">E-mail</label>
                        <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="input-base"
                        />
                    </div>

                    <div>
                        <label className="block text-xs text-zinc-400 mb-1">Senha</label>
                        <input
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="input-base"
                        />
                    </div>

                    <button disabled={submitting} className="btn-primary">
                        {submitting ? 'Entrando...' : 'Entrar'}
                    </button>
                </form>

                <p className="text-center text-xs text-zinc-400">
                    Não tem conta?{" "}
                    <Link to={"/register"} className="text-indigo-400 hover:underline">
                        Cadastre-se
                    </Link>
                </p>
            </div>
        </div>
    );
}