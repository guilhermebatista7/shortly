import { apiFetch } from "@/services/api";
import { BarChart3, Calendar, Copy, Lock, QrCode, Trash2, X } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useEffect, useState } from "react";

interface LinkItem {
    id: string;
    shortCode: string;
    originalUrl: string;
    title: string | null;
    hasPassword: boolean;
    expiresAt: string | null;
    isActive: boolean;
    clickCount: number;
}

interface Overview {
    totalLinks: number;
    activeLinks: number;
    totalClicks: number;
}

interface LinkSat {
    date: string;
    device: string | null;
    referrerDomain: string | null;
    clicks: number;
}

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

export function DashboardPage() {
    const [links, setLinks] = useState<LinkItem[]>([]);
    const [overview, setOverview] = useState<Overview>({ totalLinks: 0, activeLinks: 0, totalClicks: 0 });
    const [qrCodeUrl, setQrCodeUrl] = useState<string | null>(null);

    //Form
    const [originalUrl, setOriginalUrl] = useState("");
    const [customCode, setCustomCode] = useState("");
    const [password, setPassword] = useState("");
    const [expiresAt, setExpiresAt] = useState("");
    const [error, setError] = useState("");

    const [selectedStatus, setSelectedStatus] = useState<LinkSat[] | null>(null);

    async function loadData() {
        const [linksRes, overviewRes] = await Promise.all([
            apiFetch<{ links: LinkItem[] }>("/api/links"),
            apiFetch<Overview>("/api/analytics/overview"),
        ]);
        setLinks(linksRes.links);
        setOverview(overviewRes)
    }

    useEffect(() => {
        loadData();
    }, []);

    async function handleCreate(e: React.FormEvent) {
        e.preventDefault();
        setError("");
        try {
            await apiFetch("/api/links", {
                method: "POST",
                body: JSON.stringify({
                    originalUrl,
                    customCode: customCode || undefined,
                    password: password || undefined,
                    expiresAt: expiresAt ? new Date(expiresAt).toISOString() : undefined,
                })
            });
            setOriginalUrl("");
            setCustomCode("");
            setPassword("");
            setExpiresAt("");
            loadData();
        } catch (error) {
            setError(error instanceof Error ? error.message : "Erro ao criar link")
        }
    }

    async function handleDelete(id: string) {
        await apiFetch(`/api/links/${id}`, { method: "DELETE" });
        loadData();
    }

    async function handleViewStatus(linkId: string) {
        try {
            const res = await apiFetch<{
                linkId: string;
                totalClicks: number;
                stats: LinkSat[];
            }>(`/api/analytics/${linkId}`);

            setSelectedStatus(res.stats);

        } catch (error) {
            console.error("Erro ao buscar analytics:", error);
        }
    }

    return (
        <div className="min-h-screen p-6 max-w-5xl mx-auto space-y-6">

            <div className="grid grid-cols-3 gap-4">
                <div className="card-surface">
                    <p className="text-xs text-zinc-400">Total Links</p>
                    <p className="text-2xl font-bold">{overview.totalLinks}</p>
                </div>
                <div className="card-surface">
                    <p className="text-xs text-zinc-400">Links Ativos</p>
                    <p className="text-2xl font-bold">{overview.activeLinks}</p>
                </div>
                <div className="card-surface">
                    <p className="text-xs text-zinc-400">Total de Cliques</p>
                    <p className="text-2xl font-bold">{overview.totalClicks}</p>
                </div>
            </div>

            <form onSubmit={handleCreate} className="card-surface space-y-4">
                <h2 className="font-semibold text-sm">Encurtar nova URL</h2>
                {error && <p className="alert-error">{error}</p>}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <input className="input-base" type="text" placeholder="https://sua_url-longa.com" required value={originalUrl} onChange={(e) => setOriginalUrl(e.target.value)} />
                    <input className="input-base" type="text" placeholder="Código personalizado (opcional)" value={customCode} onChange={(e) => setCustomCode(e.target.value)} />
                    <input className="input-base" type="password" placeholder="Senha do link (opcional)" value={password} onChange={(e) => setPassword(e.target.value)} />
                    <input className="input-base" type="datetime-local" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} />
                </div>
                <button className="btn-primary md:w-auto">Encurtar URL</button>
            </form>

            <div className="card-surface space-y-3">
                <h2 className="font-semibold text-sm">Seus links</h2>
                {links.map((link) => {
                    const shortUrl = `${API_URL}/${link.shortCode}`;
                    return (
                        <div key={link.id} className="flex items-center justify-between p-3 rounded-xl bg-zinc-950 border border-zinc-800">
                            <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                    <a href={shortUrl} target="_blank" rel="noreferrer" className="text-indigo-400 font-medium text-sm hover:underline">
                                        /{link.shortCode}
                                    </a>
                                    {link.hasPassword && <Lock className="w-3.5 h-3.5 text-amber-400" />}
                                    {link.expiresAt && <Calendar className="w-3.5 h-3.5 text-zinc-400" />}
                                </div>
                                <p className="text-xs text-zinc-500 truncate">{link.originalUrl}</p>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-xs text-zinc-400 mr-2">{link.clickCount} cliques</span>
                                <button onClick={() => navigator.clipboard.writeText(shortUrl)} className="btn-ghost" title="Copiar"><Copy className="w-4 h-4" /></button>
                                <button onClick={() => setQrCodeUrl(shortUrl)} className="btn-ghost" title="QR Code"><QrCode className="w-4 h-4" /></button>
                                <button onClick={() => handleDelete(link.id)} className="btn-ghost text-red-400" title="Excluir"><Trash2 className="w-4 h-4" /></button>
                                <button onClick={() => handleViewStatus(link.id)} className="btn-ghost" title="Analytics"><BarChart3 className="w-4 h-4" /></button>
                            </div>
                        </div>
                    )
                })}
            </div>

            {qrCodeUrl && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4">
                    <div className="card-surface flex flex-col items-center gap-4 relative">
                        <button onClick={() => setQrCodeUrl(null)} className="absolute top-3 right-3 text-zinc-400 hover:text-white"><X className="w-4 h-4" /></button>
                        <h3 className="font-semibold text-sm">QR Code do Link</h3>
                        <div className="p-3 bg-white rounded-xl">
                            <QRCodeSVG value={qrCodeUrl} size={180} />
                        </div>
                        <p className="text-xs text-zinc-400">{qrCodeUrl}</p>
                    </div>
                </div>
            )}

            {selectedStatus && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4">
                    <div className="card-surface w-full max-w-md space-y-4 relative">
                        <button onClick={() => setSelectedStatus(null)} className="absolute top-3 right-3 text-zinc-400 hover:text-white"><X className="w-4 h-4" /></button>
                        <h3 className="font-semibold text-sm">Analytics do link</h3>
                        {selectedStatus.length === 0 ? (
                            <p className="text-xs text-zinc-400">Nenhum clique registrado</p>
                        ) : (
                            <div className="space-y-2 max-h-64 overflow-y-auto">
                                {selectedStatus.map((s, i) => (
                                    <div key={i} className="flex justify-between text-xs p-2 rounded bg-zinc-950 border border-zinc-800">
                                        <span>{s.date} • {s.device} • {s.referrerDomain}</span>
                                        <span className="font-semibold text-indigo-400">{s.clicks} cliques</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}