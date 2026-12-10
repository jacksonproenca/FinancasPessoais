const baseUrl = import.meta.env.VITE_API_URL || '/api';
const TOKEN_KEY = 'financas:token';

/** Erro devolvido pela API. `message` traz o texto de `{ "error": "..." }`. */
export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

// O token de login fica no localStorage: assim o usuário continua logado ao recarregar a página
export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

// Quem quiser ser avisado quando a sessão expirar (o AuthProvider) se cadastra aqui
let onUnauthorized: (() => void) | null = null;
export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler;
}

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

async function send(method: HttpMethod, path: string, body?: unknown): Promise<Response> {
  const headers: Record<string, string> = {};
  const token = tokenStorage.get();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  let res: Response;
  try {
    res = await fetch(`${baseUrl}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    // fetch só falha assim quando nem chegou a ter resposta (API desligada, sem internet...)
    throw new ApiError('Não foi possível conectar à API', 0);
  }

  if (!res.ok) {
    const data: unknown = await res.json().catch(() => null);
    const message =
      data && typeof data === 'object' && 'error' in data && typeof data.error === 'string'
        ? data.error
        : `Erro ${res.status} ao chamar ${path}`;

    // Token expirado ou inválido: desloga (exceto na própria tela de login)
    if (res.status === 401 && !path.startsWith('/auth/')) {
      onUnauthorized?.();
    }
    throw new ApiError(message, res.status);
  }
  return res;
}

async function request<T>(method: HttpMethod, path: string, body?: unknown): Promise<T> {
  const res = await send(method, path, body);
  // 204 = sucesso sem conteúdo (comum em DELETE)
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export const apiGet = <T>(path: string) => request<T>('GET', path);
export const apiPost = <T>(path: string, body: unknown) => request<T>('POST', path, body);
export const apiPut = <T>(path: string, body: unknown) => request<T>('PUT', path, body);
export const apiDelete = <T = void>(path: string) => request<T>('DELETE', path);

/** Baixa um arquivo da API (precisa do token, por isso não dá para usar um link comum). */
export async function apiDownload(path: string, fileName: string) {
  const res = await send('GET', path);
  const url = URL.createObjectURL(await res.blob());
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}

/** Monta "?a=1&b=2" ignorando valores vazios. */
export function toQuery(params: Record<string, string | number | undefined>) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') search.set(key, String(value));
  }
  const text = search.toString();
  return text ? `?${text}` : '';
}
