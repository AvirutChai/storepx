import type { BackendSale } from "../../api/agent";

export interface SaleItem {
  name: string;
  qty: number;
  // ราคา ณ วันที่ขาย แก้ราคาสินค้าทีหลังแล้วรายงานเก่าไม่เปลี่ยน
  price: number;
  cost: number;
}

export interface SaleRecord {
  id: number;
  date: string; // YYYY-MM-DD
  memberId?: number; // ไม่มี = ลูกค้าทั่วไป
  items: SaleItem[];
  total: number;
  paid: number;
}

/** วันที่ตามเวลาเครื่อง รูปแบบ YYYY-MM-DD */
export const toDateKey = (date: Date) => date.toLocaleDateString("sv-SE");

export const fromBackendSale = (sale: BackendSale): SaleRecord => {
  const soldAt = new Date(sale.createdAt);
  return {
    id: soldAt.getTime(), // เลขบิลจาก Backend เป็นข้อความ จึงใช้เวลาขายแทนเพื่อให้เรียงบิลได้
    date: toDateKey(soldAt),
    items: sale.items.map((item) => ({
      name: item.name,
      qty: item.qty,
      price: Number(item.sellPrice),
      cost: Number(item.unitCost),
    })),
    total: Number(sale.total),
    paid: Number(sale.total), // Backend ยังไม่มีการขายเชื่อ
  };
};

export type SaleStatus = "paid" | "unpaid" | "partial";

export const STATUS_LABELS: Record<SaleStatus, string> = {
  paid: "ชำระแล้ว",
  unpaid: "ค้างชำระ",
  partial: "บางส่วน",
};

export const sortByNewest = (sales: SaleRecord[]) =>
  [...sales].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);

export const getSaleStatus = ({ total, paid }: SaleRecord): SaleStatus => {
  if (paid >= total) return "paid";
  return paid > 0 ? "partial" : "unpaid";
};

// ข้อมูลตัวอย่างตามแบบใน Figma ใช้เมื่อเชื่อมต่อ Backend ไม่ได้
// หน้าค้างชำระและหน้าสมาชิกคำนวณยอดจากรายการชุดนี้
export const mockSales: SaleRecord[] = [
  {
    id: 1,
    date: "2026-05-31",
    memberId: 1,
    items: [
      { name: "น้ำดื่ม 600ml", qty: 3, price: 8, cost: 5 },
      { name: "มาม่าต้มยำ", qty: 2, price: 10, cost: 6 },
    ],
    total: 44,
    paid: 44,
  },
  {
    id: 2,
    date: "2026-06-04",
    memberId: 2,
    items: [
      { name: "บุหรี่ธรรมดา", qty: 2, price: 65, cost: 55 },
      { name: "โค้ก 325ml", qty: 4, price: 18, cost: 12 },
    ],
    total: 202,
    paid: 0,
  },
  {
    id: 3,
    date: "2026-06-07",
    memberId: 3,
    items: [
      { name: "สบู่ก้อน", qty: 1, price: 25, cost: 18 },
      { name: "ยาสีฟัน", qty: 1, price: 45, cost: 30 },
    ],
    total: 70,
    paid: 0,
  },
  {
    id: 4,
    date: "2026-06-09",
    memberId: 1,
    items: [
      { name: "น้ำดื่ม 600ml", qty: 5, price: 8, cost: 5 },
      { name: "ขนมปังแผ่น", qty: 1, price: 30, cost: 20 },
    ],
    total: 70,
    paid: 70,
  },
  {
    id: 5,
    date: "2026-06-09",
    memberId: 4,
    items: [
      { name: "บุหรี่ธรรมดา", qty: 3, price: 65, cost: 55 },
      { name: "โค้ก 325ml", qty: 6, price: 18, cost: 12 },
    ],
    total: 303,
    paid: 200,
  },
  {
    id: 6,
    date: "2026-06-29",
    memberId: 2,
    items: [
      { name: "มาม่าต้มยำ", qty: 5, price: 10, cost: 6 },
      { name: "น้ำแข็ง 1kg", qty: 2, price: 12, cost: 8 },
    ],
    total: 74,
    paid: 0,
  },
];
