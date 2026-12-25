// API Configuration
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5123/api";

// DTO Interfaces matching Backend ApiStorePx
export interface BackendProduct {
  id: number;
  name: string;
  sellPrice: number;
  stock: number;
  avgCost: number;
  createAt: string;
  updateAt?: string | null;
}

export interface CreateProductDto {
  name: string;
  sellPrice: number;
}

export interface UpdateProductDto {
  name: string;
  sellPrice: number;
}

export interface CreateReStockDto {
  productId: number;
  packCost: number;
  unitsPerPack: number;
  packs: number;
}

export interface CheckoutItemDto {
  productId: number;
  qty: number;
}

export const PaymentMethod = {
  Cash: 1,
  Transfer: 2,
} as const;

export type PaymentMethod = (typeof PaymentMethod)[keyof typeof PaymentMethod];

export interface CheckoutDto {
  paymentMethod: PaymentMethod;
  items: CheckoutItemDto[];
}

export interface CheckoutResponse {
  message: string;
  saleId: number;
  total: number;
  cost: number;
  profit: number;
  paymentMethod: PaymentMethod;
  items?: any;
}

// HTTP request helper
async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${API_BASE_URL}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;
  
  const headers = {
    "Content-Type": "application/json",
    Accept: "application/json",
    ...(options?.headers || {}),
  };

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let errorDetail = "";
    try {
      const errJson = await response.json();
      errorDetail = typeof errJson === "string" ? errJson : JSON.stringify(errJson);
    } catch {
      errorDetail = await response.text();
    }
    throw new Error(errorDetail || `API request failed with status ${response.status}`);
  }

  // Handle empty responses (e.g. 204 No Content)
  if (response.status === 204) {
    return {} as T;
  }

  return response.json();
}

// Product API
export const ProductAPI = {
  getAll: () => request<BackendProduct[]>("/Product/GetAllProducts"),
  getById: (id: number) => request<BackendProduct>(`/Product/${id}`),
  create: (dto: CreateProductDto) =>
    request<BackendProduct>("/Product/CreateProduct", {
      method: "POST",
      body: JSON.stringify(dto),
    }),
  update: (id: number, dto: UpdateProductDto) =>
    request<BackendProduct>(`/Product/${id}`, {
      method: "PUT",
      body: JSON.stringify(dto),
    }),
  delete: (id: number) =>
    request<BackendProduct>(`/Product/${id}`, {
      method: "DELETE",
    }),
};

// ReStock API
export const ReStockAPI = {
  create: (dto: CreateReStockDto) =>
    request<any>("/ReStock/CreateReStockDto", {
      method: "POST",
      body: JSON.stringify(dto),
    }),
};

// Sale API (Checkout)
export const SaleAPI = {
  checkout: (dto: CheckoutDto) =>
    request<CheckoutResponse>("/Sale", {
      method: "POST",
      body: JSON.stringify(dto),
    }),
};

export default {
  Product: ProductAPI,
  ReStock: ReStockAPI,
  Sale: SaleAPI,
};
