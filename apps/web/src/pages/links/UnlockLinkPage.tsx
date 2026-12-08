import { apiFetch } from "@/services/api";
import { Lock } from "lucide-react";
import { useState } from "react";
import { useParams } from "react-router-dom";

export function UnlockLinkPage(){
    const { code } = useParams<{ code: string }>();
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e: React.FormEvent){
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            const res = await apiFetch<{ originalUrl: string }>(`/api/links/${code}/verify-password`, {
                method: "POST",
                body: JSON.stringify({ password }),
            });
            window.location.href = res.originalUrl;
        } catch (error) {
            setError(error instanceof Error ? error.message : 'Senha incorreta');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-zinc-950">
            <div className="w-full max-w-sm space-y-5 card-surface text-center">
                <Lock className="w-8 h-8 text-amber-400 mx-auto"/>
                <h1 className="text-lg font-bold">Link Protegido</h1>
                <p className="text-xs text-zinc-400">Digite a senha para acessar o link</p>
                <form onSubmit={handleSubmit} className="space-y-3">
                    {error && <p className="alert-error">{error}</p>}
                    <input 
                        type="password" 
                        required 
                        placeholder="Senha" 
                        className="input-base" 
                        onChange={(e) => setPassword(e.target.value)}
                    />
                    <button disabled={loading} className="btn-primary">
                        {loading ? "Verificando..." : "Acessar"}
                    </button>
                </form>
            </div>
        </div>
    )
}