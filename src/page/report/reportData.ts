import { toDateKey, type SaleRecord } from "../history/historyData";

export interface ProfitSummary {
  revenue: number;
  cost: number;
  profit: number;
}

export interface BestSeller {
  name: string;
  qty: number;
  revenue: number;
}

export interface MemberDebt {
  memberId: number;
  billCount: number;
  owed: number;
}

/** รายรับ = เงินที่รับมาแล้ว, ต้นทุน = สินค้าที่ขายออกไปทั้งหมดรวมที่ยังค้างชำระ */
export const summarizeProfit = (sales: SaleRecord[]): ProfitSummary => {
  const revenue = sales.reduce((sum, sale) => sum + sale.paid, 0);
  const cost = sales
    .flatMap((sale) => sale.items)
    .reduce((sum, item) => sum + item.cost * item.qty, 0);
  return { revenue, cost, profit: revenue - cost };
};

export type PeriodKey = "day" | "week" | "month" | "year";

export const getPeriodSummaries = (
  sales: SaleRecord[],
  now: Date,
): (ProfitSummary & { key: PeriodKey; label: string })[] => {
  const today = toDateKey(now);
  const daysFromMonday = (now.getDay() + 6) % 7;
  const monday = toDateKey(
    new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysFromMonday),
  );
  const summarize = (isInPeriod: (date: string) => boolean) =>
    summarizeProfit(sales.filter((sale) => isInPeriod(sale.date)));

  return [
    { key: "day", label: "วันนี้", ...summarize((date) => date === today) },
    { key: "week", label: "สัปดาห์นี้", ...summarize((date) => date >= monday && date <= today) },
    { key: "month", label: "เดือนนี้", ...summarize((date) => date.startsWith(today.slice(0, 7))) },
    { key: "year", label: "ปีนี้", ...summarize((date) => date.startsWith(today.slice(0, 4))) },
  ];
};

/** 12 เดือนล่าสุด เรียงจากเก่าไปใหม่ */
export const getMonthlySummaries = (sales: SaleRecord[], now: Date) =>
  Array.from({ length: 12 }, (_, index) => {
    const month = new Date(now.getFullYear(), now.getMonth() - 11 + index, 1);
    const key = toDateKey(month).slice(0, 7);
    return {
      key,
      label: `${month.toLocaleDateString("th-TH", { month: "short" })} ${month.getFullYear()}`,
      ...summarizeProfit(sales.filter((sale) => sale.date.startsWith(key))),
    };
  });

export const getBestSellers = (sales: SaleRecord[]): BestSeller[] => {
  const byName = new Map<string, BestSeller>();
  for (const item of sales.flatMap((sale) => sale.items)) {
    const current = byName.get(item.name) ?? { name: item.name, qty: 0, revenue: 0 };
    byName.set(item.name, {
      name: item.name,
      qty: current.qty + item.qty,
      revenue: current.revenue + item.price * item.qty,
    });
  }
  return [...byName.values()].sort((a, b) => b.qty - a.qty);
};

export const getMemberDebts = (sales: SaleRecord[]): MemberDebt[] => {
  const byMember = new Map<number, MemberDebt>();
  for (const { memberId, total, paid } of sales) {
    if (memberId === undefined || paid >= total) continue;
    const current = byMember.get(memberId) ?? { memberId, billCount: 0, owed: 0 };
    byMember.set(memberId, {
      memberId,
      billCount: current.billCount + 1,
      owed: current.owed + total - paid,
    });
  }
  return [...byMember.values()].sort((a, b) => b.owed - a.owed);
};
