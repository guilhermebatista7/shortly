import { useAuthStore } from "@/stores/useAuthSore";
import { MessageCircleQuestion } from "lucide-react";
import { useEffect, useState } from "react"

export function ProfilePage() {

    const [error, setError] = useState('');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const user = useAuthStore((s) => s.user);
    const updateProfile = useAuthStore((s) => s.updateProfile);

    async function handleUpadte(e: React.FormEvent) {
        e.preventDefault();
        setError('');
        setSubmitting(true);
        try {
            const passwordClean = password.trim();
            await updateProfile({
                name,
                email,
                ...(passwordClean ? { password: passwordClean } : {}),
            });
        } catch (error) {
            setError(error instanceof Error ? error.message : 'Erro ao atualizar perfil');
        } finally {
            setSubmitting(false);
        }

    }

    useEffect(() => {
        if (user) {
            setName(user.name);
            setEmail(user.email);
        }
    }, [user]);

    return (
        <div className="min-h-screen p-6 max-w-5xl mx-auto space-y-6">
            <form onSubmit={handleUpadte} className="card-surface space-y-4">
                <h2 className="font-semibold text-sm">Meu perfil</h2>
                {error && <p className="alert-error">{error}</p>}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">

                    <div className="flex flex-col">
                        <label htmlFor="name">Nome</label>
                        <input className="input-base" id="name" type="text" placeholder="Nome" required value={name} onChange={(e) => setName(e.target.value)} />
                    </div>

                    <div className="flex flex-col">
                        <label htmlFor="email">Email</label>
                        <input className="input-base" id="email" type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
                    </div>

                    <div className="flex flex-col">
                        <label htmlFor="password" className="flex gap-1">
                            Senha 
                            <span title="Digite uma nova senha ou deixe em branco para manter a atual"><MessageCircleQuestion className="w-4"/></span>
                        </label>
                        <input className="input-base" id="password" type="password" placeholder="Digite uma nova senha ou deixe em branco para manter a atual" value={password} onChange={(e) => setPassword(e.target.value)} />
                    </div>

                </div>
                <button className="btn-primary md:w-auto" disabled={submitting}>
                    {submitting ? 'Salvando...' : 'Salvar'}
                </button>
            </form>
        </div>
    )
}