export interface OverdueRecord {
  id: number;
  memberName: string;
  month: string; // YYYY-MM
  itemCount: number;
  total: number;
  paid: number;
}

// ข้อมูลตัวอย่างตามแบบใน Figma ใช้จนกว่า Backend จะมี API ค้างชำระ
export const mockOverdueRecords: OverdueRecord[] = [
  { id: 1, memberName: "ส.ต.ท. สมชาย ใจดี", month: "2026-06", itemCount: 1, total: 70, paid: 70 },
  { id: 2, memberName: "จ.ส.อ. วิชัย มั่นคง", month: "2026-06", itemCount: 2, total: 276, paid: 0 },
  { id: 3, memberName: "ส.อ. ประยุทธ์ ศรีดี", month: "2026-06", itemCount: 1, total: 70, paid: 0 },
  { id: 4, memberName: "พ.ต.ท. มนัส ดีใจ", month: "2026-06", itemCount: 1, total: 303, paid: 200 },
];

export const getRemaining = (record: OverdueRecord) => record.total - record.paid;

export const countOverdue = (records: OverdueRecord[]) =>
  records.filter((record) => getRemaining(record) > 0).length;
