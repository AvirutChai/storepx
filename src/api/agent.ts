import { clearToken, getToken, setToken } from "./auth";

// API Configuration
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5123/api";

// DTO Interfaces matching Backend ApiStorePx
export interface BackendProduct {
  id: number;
  name: string;
  categoryId?: number | null;
  imageUrl?: string | null;
  sellPrice: number;
  stock: number;
  avgCost: number;
  createAt: string;
  updateAt?: string | null;
}

export interface BackendCategory {
  id: number;
  name: string;
}

export interface CreateProductDto {
  name: string;
  categoryId: number;
  sellPrice: number;
  image?: File;
}

export interface UpdateProductDto {
  name: string;
  categoryId: number;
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
  saleId: string;
  total: number;
  cost: number;
  profit: number;
  paymentMethod: PaymentMethod;
  items?: any;
}

export interface BackendSale {
  id: string;
  createdAt: string;
  paymentMethod: PaymentMethod;
  total: number;
  cost: number;
  profit: number;
  items: {
    productId: number;
    name: string;
    qty: number;
    sellPrice: number;
    unitCost: number;
  }[];
}

// HTTP request helper
async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${API_BASE_URL}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;
  
  const token = getToken();
  const headers = {
    // FormData ให้เบราว์เซอร์กำหนด Content-Type เอง
    ...(options?.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
    Accept: "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options?.headers || {}),
  };

  const response = await fetch(url, {
    ...options,
    headers,
  });

  // เข้าสู่ระบบหมดอายุ
  if (response.status === 401 && token) {
    clearToken();
    window.location.assign("/LoginPage");
    throw new Error("กรุณาเข้าสู่ระบบใหม่");
  }

  if (response.status >= 500) {
    throw new Error(`Backend ขัดข้อง (${response.status})`);
  }

  if (!response.ok) {
    let errorDetail = await response.text();
    try {
      const errJson = JSON.parse(errorDetail);
      errorDetail = typeof errJson === "string" ? errJson : JSON.stringify(errJson);
    } catch {
      // ไม่ใช่ JSON ใช้ข้อความเดิม
    }
    throw new Error(errorDetail || `API request failed with status ${response.status}`);
  }

  // Handle empty responses (e.g. 204 No Content)
  if (response.status === 204) {
    return {} as T;
  }

  return response.json();
}

export interface Credentials {
  username: string;
  password: string;
}

export interface ChangePasswordDto {
  currentPassword: string;
  newPassword: string;
}

export interface BackendUser {
  id: number;
  username: string;
  createdAt: string;
  isMe: boolean;
}

// Auth API
export const AuthAPI = {
  /** สมัครเองได้เฉพาะตอนที่ยังไม่มีบัญชีในระบบ */
  canRegister: () => request<boolean>("/Auth/CanRegister"),
  register: (dto: Credentials) =>
    request<{ message: string }>("/Auth/Register", {
      method: "POST",
      body: JSON.stringify(dto),
    }),
  login: async (dto: Credentials) => {
    clearToken();
    const { accessToken } = await request<{ accessToken: string }>("/Auth/Login", {
      method: "POST",
      body: JSON.stringify(dto),
    });
    setToken(accessToken);
  },
  /** เปลี่ยนแล้ว token เก่าใช้ไม่ได้ทุกเครื่อง จึงต้องเก็บอันใหม่ */
  changePassword: async (dto: ChangePasswordDto) => {
    const { accessToken } = await request<{ accessToken: string }>("/Auth/ChangePassword", {
      method: "POST",
      body: JSON.stringify(dto),
    });
    setToken(accessToken);
  },
};

// User API
export const UserAPI = {
  getAll: () => request<BackendUser[]>("/User"),
  delete: (id: number) => request<unknown>(`/User/${id}`, { method: "DELETE" }),
};

/** ข้อความสำหรับหน้าเข้าสู่ระบบและสมัครสมาชิก */
export const authErrorText = (err: unknown) => {
  // fetch แจ้ง TypeError เมื่อติดต่อเซิร์ฟเวอร์ไม่ได้
  if (err instanceof TypeError) return "เชื่อมต่อ Backend ไม่ได้ กรุณาเปิด Backend ก่อน";
  return err instanceof Error ? err.message : "กรุณาลองใหม่อีกครั้ง";
};

// Category API
export const CategoryAPI = {
  getAll: () => request<BackendCategory[]>("/Category/GetAllCategories"),
};

/** Backend ส่งที่อยู่รูปแบบไม่มีโดเมน เช่น /uploads/products/xxx.jpg */
export const imageSrc = (imageUrl: string) =>
  new URL(imageUrl, new URL(API_BASE_URL, window.location.href)).href;

// Product API
export const ProductAPI = {
  getAll: () => request<BackendProduct[]>("/Product/GetAllProducts"),
  getById: (id: number) => request<BackendProduct>(`/Product/${id}`),
  create: ({ name, categoryId, sellPrice, image }: CreateProductDto) => {
    const form = new FormData();
    form.append("Name", name);
    form.append("CategoryId", String(categoryId));
    form.append("SellPrice", String(sellPrice));
    if (image) form.append("Image", image);
    return request<BackendProduct>("/Product/CreateProduct", { method: "POST", body: form });
  },
  update: (id: number, dto: UpdateProductDto) =>
    request<BackendProduct>(`/Product/${id}`, {
      method: "PUT",
      body: JSON.stringify(dto),
    }),
  decreaseStock: (id: number, qty: number) =>
    request<unknown>(`/Product/${id}/DecreaseStock`, {
      method: "POST",
      body: JSON.stringify({ qty }),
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

// Sale API (Checkout, History)
export const SaleAPI = {
  getAll: () => request<BackendSale[]>("/Sale"),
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
