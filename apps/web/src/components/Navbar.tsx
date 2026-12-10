import { useAuthStore } from "@/stores/useAuthSore";
import { Home, Link2, LinkIcon, LogOut, User2Icon } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

export const Navbar = () => {
    const { user, logout } = useAuthStore();
    const navigate = useNavigate();

    return (
        <div className="flex items-center justify-around p-4">
            <div className="flex  items-center gap-2 text-indigo-400 font-bold text-lg">
                <Link2 className="w-5 h-5" />
                <span className="text-zinc-100 flex gap-2">Shortly {user && (<h2 className="text-xl font-bold">- Olá, {user?.name}</h2>)}</span>
            </div>

            {user ? (

                <div className="flex">
                    <button onClick={() => navigate("/home")} className="btn-ghost flex items-center gap-2">
                        <Home className="w-4 h-4" /> Home
                    </button>

                    <button onClick={() => navigate("/dashboard")} className="btn-ghost flex items-center gap-2">
                        <LinkIcon className="w-4 h-4" /> Meus Links
                    </button>

                    <button onClick={() => navigate("/profile")} className="btn-ghost flex items-center gap-2">
                        <User2Icon className="w-4 h-4" /> Perfil
                    </button>

                    <button onClick={logout} className="btn-ghost flex items-center gap-2">
                        <LogOut className="w-4 h-4" /> Logout
                    </button>
                </div>

            ) : (

                <div className="flex items-center gap-3">
                    <button onClick={() => navigate("/home")} className="btn-ghost flex items-center gap-2">
                        <Home className="w-4 h-4" /> Home
                    </button>
                    <Link to="/login" className="btn-ghost">Entrar</Link>
                    <Link to="/register" className="btn-primary w-auto">Criar conta</Link>
                </div>
            )}

        </div >
    );
}