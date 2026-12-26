import type { SaleRecord } from "../history/historyData";

export interface OverdueRecord {
  id: string;
  memberId: number;
  month: string; // YYYY-MM
  itemCount: number;
  total: number;
  paid: number;
}

export const getRemaining = (record: OverdueRecord) => record.total - record.paid;

export const countOverdue = (records: OverdueRecord[]) =>
  records.filter((record) => getRemaining(record) > 0).length;

const getMonth = (sale: SaleRecord) => sale.date.slice(0, 7);

/** รวมรายการขายเป็นยอดรายเดือนของสมาชิกแต่ละคน */
export const buildOverdueRecords = (sales: SaleRecord[]): OverdueRecord[] => {
  const records = new Map<string, OverdueRecord>();
  for (const sale of sales) {
    if (sale.memberId === undefined) continue;
    const month = getMonth(sale);
    const id = `${sale.memberId}-${month}`;
    const record = records.get(id) ?? {
      id,
      memberId: sale.memberId,
      month,
      itemCount: 0,
      total: 0,
      paid: 0,
    };
    records.set(id, {
      ...record,
      itemCount: record.itemCount + 1,
      total: record.total + sale.total,
      paid: record.paid + sale.paid,
    });
  }
  return [...records.values()].sort((a, b) => a.memberId - b.memberId);
};

/** ตัดยอดที่รับชำระจากรายการเก่าสุดของเดือนนั้นก่อน */
export const applyPayment = (
  sales: SaleRecord[],
  record: OverdueRecord,
  amount: number,
): SaleRecord[] => {
  const paidById = new Map<number, number>();
  let left = amount;
  const targets = sales
    .filter((sale) => sale.memberId === record.memberId && getMonth(sale) === record.month)
    .sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id);
  for (const sale of targets) {
    const payment = Math.min(left, sale.total - sale.paid);
    paidById.set(sale.id, sale.paid + payment);
    left -= payment;
  }
  return sales.map((sale) => ({ ...sale, paid: paidById.get(sale.id) ?? sale.paid }));
};
