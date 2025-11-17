const deriveDefaultBaseUrl = () => {
  if (import.meta.env.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL;
  }

  if (import.meta.env.DEV) {
    // During `npm run dev` we proxy /api to the backend, so stay relative.
    return '/api/v1';
  }

  // In production (e.g., Docker + nginx) assume same-origin hosting.
  if (typeof window !== 'undefined') {
    return `${window.location.origin}/api/v1`;
  }

  return 'http://localhost:8080/api/v1';
};

const API_BASE_URL = deriveDefaultBaseUrl().replace(/\/$/, '');
const API_USERNAME = import.meta.env.VITE_API_USERNAME ?? 'smartbudget';
const API_PASSWORD = import.meta.env.VITE_API_PASSWORD ?? 'smartbudget';

const toBase64 = (value: string) => {
  if (typeof globalThis !== 'undefined') {
    const globalAny = globalThis as { btoa?: (value: string) => string; Buffer?: any };
    if (typeof globalAny.btoa === 'function') {
      return globalAny.btoa(value);
    }
    if (globalAny.Buffer) {
      return globalAny.Buffer.from(value, 'utf-8').toString('base64');
    }
  }
  throw new Error('Unable to encode credentials to base64 in the current environment.');
};

const AUTHORIZATION_HEADER = `Basic ${toBase64(`${API_USERNAME}:${API_PASSWORD}`)}`;

export type TransactionKind = 'INCOME' | 'EXPENSE';

export interface Transaction {
  id: number;
  type: TransactionKind;
  amount: number;
  transactionDate: string;
  notes?: string | null;
  categoryCode: string;
  categoryName: string;
  userId: number;
  createdAt: string;
  updatedAt: string;
}

export interface TransactionPageResponse {
  items: Transaction[];
  totalElements: number;
  totalPages: number;
  page: number;
  size: number;
}

export interface TransactionCreateRequest {
  categoryCode: string;
  type: TransactionKind;
  amount: number;
  transactionDate: string;
  notes?: string;
}

export interface TransactionQueryParams {
  page?: number;
  size?: number;
  from?: string;
  to?: string;
  categoryCode?: string | null;
}

export interface Category {
  code: string;
  name: string;
  type: TransactionKind;
  color?: string | null;
  archived: boolean;
}

export interface CategoryCreateRequest {
  name: string;
  type: TransactionKind;
  color?: string | null;
}

function buildQuery(params: Record<string, string | number | undefined | null>): string {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.append(key, String(value));
    }
  });
  const query = searchParams.toString();
  return query ? `?${query}` : '';
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    try {
      const errorBody = await response.json();
      if (errorBody?.detail) {
        message = errorBody.detail;
      }
    } catch (err) {
      // ignore JSON parse errors
    }
    throw new Error(message);
  }
  return response.json() as Promise<T>;
}

export async function fetchCategories(): Promise<Category[]> {
  const response = await fetch(`${API_BASE_URL}/categories`, {
    method: 'GET',
    mode: 'cors',
    headers: {
      Authorization: AUTHORIZATION_HEADER,
      Accept: 'application/json',
    },
    credentials: 'include',
  });
  return handleResponse<Category[]>(response);
}

export async function fetchTransactions(params: TransactionQueryParams): Promise<TransactionPageResponse> {
  const query = buildQuery({
    page: params.page,
    size: params.size,
    from: params.from,
    to: params.to,
    categoryCode: params.categoryCode ?? undefined,
  });
  const response = await fetch(`${API_BASE_URL}/transactions${query}`, {
    method: 'GET',
    mode: 'cors',
    headers: {
      Authorization: AUTHORIZATION_HEADER,
      'Accept': 'application/json',
    },
    credentials: 'include',
  });
  return handleResponse<TransactionPageResponse>(response);
}

export async function createTransaction(request: TransactionCreateRequest): Promise<Transaction> {
  const response = await fetch(`${API_BASE_URL}/transactions`, {
    method: 'POST',
    mode: 'cors',
    headers: {
      Authorization: AUTHORIZATION_HEADER,
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
    body: JSON.stringify(request),
    credentials: 'include',
  });
  return handleResponse<Transaction>(response);
}

export async function createCategory(request: CategoryCreateRequest): Promise<Category> {
  const response = await fetch(`${API_BASE_URL}/categories`, {
    method: 'POST',
    mode: 'cors',
    headers: {
      Authorization: AUTHORIZATION_HEADER,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(request),
    credentials: 'include',
  });
  return handleResponse<Category>(response);
}
