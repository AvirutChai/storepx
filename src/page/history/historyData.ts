export interface SaleItem {
  name: string;
  qty: number;
}

export interface SaleRecord {
  id: number;
  date: string; // YYYY-MM-DD
  memberId?: number; // ไม่มี = ลูกค้าทั่วไป
  items: SaleItem[];
  total: number;
  paid: number;
}

export type SaleStatus = "paid" | "unpaid" | "partial";

export const getSaleStatus = ({ total, paid }: SaleRecord): SaleStatus => {
  if (paid >= total) return "paid";
  return paid > 0 ? "partial" : "unpaid";
};

// ข้อมูลตัวอย่างตามแบบใน Figma ใช้จนกว่า Backend จะมี API ประวัติการขาย
// หน้าค้างชำระและหน้าสมาชิกคำนวณยอดจากรายการชุดนี้
export const mockSales: SaleRecord[] = [
  {
    id: 1,
    date: "2026-05-31",
    memberId: 1,
    items: [{ name: "น้ำดื่ม 600ml", qty: 3 }, { name: "มาม่าต้มยำ", qty: 2 }],
    total: 44,
    paid: 44,
  },
  {
    id: 2,
    date: "2026-06-04",
    memberId: 2,
    items: [{ name: "บุหรี่ธรรมดา", qty: 2 }, { name: "โค้ก 325ml", qty: 4 }],
    total: 202,
    paid: 0,
  },
  {
    id: 3,
    date: "2026-06-07",
    memberId: 3,
    items: [{ name: "สบู่ก้อน", qty: 1 }, { name: "ยาสีฟัน", qty: 1 }],
    total: 70,
    paid: 0,
  },
  {
    id: 4,
    date: "2026-06-09",
    memberId: 1,
    items: [{ name: "น้ำดื่ม 600ml", qty: 5 }, { name: "ขนมปังแผ่น", qty: 1 }],
    total: 70,
    paid: 70,
  },
  {
    id: 5,
    date: "2026-06-09",
    memberId: 4,
    items: [{ name: "บุหรี่ธรรมดา", qty: 3 }, { name: "โค้ก 325ml", qty: 6 }],
    total: 303,
    paid: 200,
  },
  {
    id: 6,
    date: "2026-06-29",
    memberId: 2,
    items: [{ name: "มาม่าต้มยำ", qty: 5 }, { name: "น้ำแข็ง 1kg", qty: 2 }],
    total: 74,
    paid: 0,
  },
];
