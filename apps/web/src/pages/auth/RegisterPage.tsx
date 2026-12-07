import { useAuthStore } from "@/stores/useAuthSore";
import { Link2, X } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

export function RegisterPage(){
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const register = useAuthStore((s) => s.register);
    const navigate = useNavigate();

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError('');
        if(password !== confirmPassword){
            setError('As senhas não coincidem');
            return;
        }
        setSubmitting(true);
        try {
            await register(name, email, password, confirmPassword);
            navigate('/dashboard');
        } catch (error) {
            setError(error instanceof Error ? error.message : 'Erro ao cadastrar');
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-zinc-950">
            <div className="w-full max-w-sm space-y-6 card-surface">
                <div className="flex items-center gap-2 justify-center text-indigo-400">
                    <Link2 className="w-6 h-6" />
                    <span className="text-xl font-bold text-zinc-100">Criar Conta</span>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {error && <div className="flex gap-1">
                            <p className="alert-error w-full">
                                {error} 
                            </p>
                            <span className="mt-2 text-red-400 hover:cursor-pointer hover:scale-105" onClick={() => setError('')}>
                                <X/>
                            </span>
                        </div>}
                    <input 
                        type="text" 
                        placeholder="Nome"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm"
                    />

                    <input 
                        type="email" 
                        placeholder="E-mail"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="input-base"
                    />

                    <input 
                        type="password" 
                        placeholder="Senha (mín. 6 caracteres)"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="input-base"
                    />

                    <input 
                        type="password" 
                        placeholder="Confirmar senha"
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="input-base"
                    />

                    <button 
                        disabled={submitting} 
                        className="btn-primary"
                    >
                        {submitting ? 'Criando...' : 'Criar Conta'}    
                    </button>
                </form>

                <p className="text-center text-xs text-zinc-400">
                    Já tem uma conta?{' '}
                    <Link to={"/login"} className="text-indigo-400 hover:underline">
                        Entrar
                    </Link>
                </p>
            </div>
        </div>
    )
}