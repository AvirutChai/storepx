import {
  CategoryAPI,
  ProductAPI,
  imageSrc,
  type BackendCategory,
  type BackendProduct,
} from "../../api/agent";

export interface StoreProduct {
  id: number;
  name: string;
  categoryId?: number;
  category?: string; // ไม่มี = สินค้าเก่าที่ยังไม่ได้เลือกหมวด
  cost: number;
  price: number;
  stock: number;
  image?: string;
}

export type ProductCategory = BackendCategory;

// ข้อมูลตัวอย่างตามแบบใน Figma ใช้เมื่อเชื่อมต่อ Backend ไม่ได้
export const mockCategories: ProductCategory[] = [
  { id: 1, name: "เครื่องดื่ม" },
  { id: 2, name: "อาหาร" },
  { id: 3, name: "บุหรี่" },
  { id: 4, name: "ของใช้" },
];

export const mockProducts: StoreProduct[] = [
  { id: 1, name: "น้ำดื่ม 600ml", categoryId: 1, category: "เครื่องดื่ม", cost: 5, price: 8, stock: 120 },
  { id: 2, name: "โค้ก 325ml", categoryId: 1, category: "เครื่องดื่ม", cost: 12, price: 18, stock: 80 },
  { id: 3, name: "มาม่าต้มยำ", categoryId: 2, category: "อาหาร", cost: 6, price: 10, stock: 200 },
  { id: 4, name: "ขนมปังแผ่น", categoryId: 2, category: "อาหาร", cost: 20, price: 30, stock: 40 },
  { id: 5, name: "บุหรี่ธรรมดา", categoryId: 3, category: "บุหรี่", cost: 55, price: 65, stock: 60 },
  { id: 6, name: "สบู่ก้อน", categoryId: 4, category: "ของใช้", cost: 18, price: 25, stock: 50 },
  { id: 7, name: "ยาสีฟัน", categoryId: 4, category: "ของใช้", cost: 30, price: 45, stock: 35 },
  { id: 8, name: "น้ำแข็ง 1kg", categoryId: 1, category: "เครื่องดื่ม", cost: 8, price: 12, stock: 30 },
];

const fromBackendProduct = (
  product: BackendProduct,
  categories: ProductCategory[]
): StoreProduct => ({
  id: product.id,
  name: product.name,
  categoryId: product.categoryId ?? undefined,
  category: categories.find(({ id }) => id === product.categoryId)?.name,
  cost: Number(product.avgCost),
  price: Number(product.sellPrice),
  stock: product.stock,
  image: product.imageUrl ? imageSrc(product.imageUrl) : undefined,
});

/** โหลดสินค้าพร้อมหมวดจาก Backend */
export const loadCatalog = async () => {
  const [products, categories] = await Promise.all([ProductAPI.getAll(), CategoryAPI.getAll()]);
  return {
    products: products.map((product) => fromBackendProduct(product, categories)),
    categories,
  };
};
