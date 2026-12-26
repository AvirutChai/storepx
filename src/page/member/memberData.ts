export interface StoreMember {
  id: number;
  name: string;
  unit: string;
  creditLimit: number;
}

/** รายการขายที่ไม่มีรหัสสมาชิก = ลูกค้าทั่วไป */
export const getMemberName = (members: StoreMember[], id?: number) =>
  id === undefined
    ? "ลูกค้าทั่วไป"
    : (members.find((member) => member.id === id)?.name ?? "ไม่พบสมาชิก");

// ข้อมูลตัวอย่างตามแบบใน Figma ใช้จนกว่า Backend จะมี API สมาชิก
export const mockMembers: StoreMember[] = [
  { id: 1, name: "ส.ต.ท. สมชาย ใจดี", unit: "หน่วย นศท.", creditLimit: 2000 },
  { id: 2, name: "จ.ส.อ. วิชัย มั่นคง", unit: "หน่วย นศท.", creditLimit: 3000 },
  { id: 3, name: "ส.อ. ประยุทธ์ ศรีดี", unit: "หน่วย นศท.", creditLimit: 1500 },
  { id: 4, name: "พ.ต.ท. มนัส ดีใจ", unit: "หน่วย นศท.", creditLimit: 5000 },
];
