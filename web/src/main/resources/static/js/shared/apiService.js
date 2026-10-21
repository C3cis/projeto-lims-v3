export async function apiFetch(url, options = {}) {
    const token = window.sessionState?.token || '';

    const headers = {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        ...options.headers
    };

    const response = await fetch(url, { ...options, headers });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Erro na requisição');
    }

    // Se a resposta estiver vazia (ex: 204 No Content), retorna null
    const text = await response.text();
    return text ? JSON.parse(text) : null;
}