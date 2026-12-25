export interface OverdueRecord {
  id: number;
  memberId: number;
  month: string; // YYYY-MM
  itemCount: number;
  total: number;
  paid: number;
}

// ข้อมูลตัวอย่างตามแบบใน Figma ใช้จนกว่า Backend จะมี API ค้างชำระ
export const mockOverdueRecords: OverdueRecord[] = [
  { id: 1, memberId: 1, month: "2026-06", itemCount: 1, total: 70, paid: 70 },
  { id: 2, memberId: 2, month: "2026-06", itemCount: 2, total: 276, paid: 0 },
  { id: 3, memberId: 3, month: "2026-06", itemCount: 1, total: 70, paid: 0 },
  { id: 4, memberId: 4, month: "2026-06", itemCount: 1, total: 303, paid: 200 },
];

export const getRemaining = (record: OverdueRecord) => record.total - record.paid;

export const countOverdue = (records: OverdueRecord[]) =>
  records.filter((record) => getRemaining(record) > 0).length;
