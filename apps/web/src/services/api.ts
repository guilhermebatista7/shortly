const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

export async function apiFetch<T>(
    endpoint: string,
    options: RequestInit = {}
) : Promise<T> {
    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        credentials: "include", 
        headers: {
            'Content-Type': 'application/json',
            ...options.headers,
        },
    });

    if(response.status === 204){
        return undefined as T;
    }

    const data = await response.json();
    if(!response.ok){
        throw new Error(data.error || 'Erro na requisição');
    }

    return data;
} 