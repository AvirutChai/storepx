import type { BackendProduct } from "../../api/agent";

export interface StoreProduct {
  id: number;
  name: string;
  category?: string; // Backend ยังไม่มีข้อมูลหมวด
  cost: number;
  price: number;
  stock: number;
}

export const PRODUCT_CATEGORIES = ["เครื่องดื่ม", "อาหาร", "บุหรี่", "ของใช้"];

// ข้อมูลตัวอย่างตามแบบใน Figma ใช้เมื่อเชื่อมต่อ Backend ไม่ได้
export const mockProducts: StoreProduct[] = [
  { id: 1, name: "น้ำดื่ม 600ml", category: "เครื่องดื่ม", cost: 5, price: 8, stock: 120 },
  { id: 2, name: "โค้ก 325ml", category: "เครื่องดื่ม", cost: 12, price: 18, stock: 80 },
  { id: 3, name: "มาม่าต้มยำ", category: "อาหาร", cost: 6, price: 10, stock: 200 },
  { id: 4, name: "ขนมปังแผ่น", category: "อาหาร", cost: 20, price: 30, stock: 40 },
  { id: 5, name: "บุหรี่ธรรมดา", category: "บุหรี่", cost: 55, price: 65, stock: 60 },
  { id: 6, name: "สบู่ก้อน", category: "ของใช้", cost: 18, price: 25, stock: 50 },
  { id: 7, name: "ยาสีฟัน", category: "ของใช้", cost: 30, price: 45, stock: 35 },
  { id: 8, name: "น้ำแข็ง 1kg", category: "เครื่องดื่ม", cost: 8, price: 12, stock: 30 },
];

export const fromBackendProduct = (product: BackendProduct): StoreProduct => ({
  id: product.id,
  name: product.name,
  cost: Number(product.avgCost),
  price: Number(product.sellPrice),
  stock: product.stock,
});
