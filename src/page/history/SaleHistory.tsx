import { useState } from "react";
import { Select } from "antd";
import type { StoreMember } from "../member/memberData";
import { getSaleStatus, type SaleRecord, type SaleStatus } from "./historyData";
import "./SaleHistory.css";

interface SaleHistoryProps {
  sales: SaleRecord[];
  members: StoreMember[];
}

type StatusFilter = "all" | SaleStatus;

const STATUS_LABELS: Record<SaleStatus, string> = {
  paid: "ชำระแล้ว",
  unpaid: "ค้างชำระ",
  partial: "บางส่วน",
};

const FILTERS: { key: StatusFilter; label: string }[] = [
  { key: "all", label: "ทั้งหมด" },
  { key: "paid", label: STATUS_LABELS.paid },
  { key: "unpaid", label: STATUS_LABELS.unpaid },
  { key: "partial", label: STATUS_LABELS.partial },
];

const ALL_MEMBERS = 0;

const baht = (value: number) =>
  `฿${value.toLocaleString("th-TH", { maximumFractionDigits: 2 })}`;

export default function SaleHistory({ sales, members }: SaleHistoryProps) {
  const [memberId, setMemberId] = useState(ALL_MEMBERS);
  const [status, setStatus] = useState<StatusFilter>("all");

  const memberName = (id?: number) =>
    id === undefined
      ? "ลูกค้าทั่วไป"
      : (members.find((member) => member.id === id)?.name ?? "ไม่พบสมาชิก");

  const visibleSales = sales
    .filter((sale) => memberId === ALL_MEMBERS || sale.memberId === memberId)
    .filter((sale) => status === "all" || getSaleStatus(sale) === status)
    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);

  return (
    <div className="history">
      <h1>ประวัติการซื้อขาย ({visibleSales.length} รายการ)</h1>

      <div className="history__box history__filters">
        <Select
          className="history__member"
          aria-label="เลือกสมาชิก"
          value={memberId}
          onChange={setMemberId}
          options={[
            { value: ALL_MEMBERS, label: "ทุกสมาชิก" },
            ...members.map((member) => ({ value: member.id, label: member.name })),
          ]}
        />
        <div className="history__tabs" role="group" aria-label="สถานะการชำระ">
          {FILTERS.map((filter) => (
            <button
              key={filter.key}
              type="button"
              aria-pressed={status === filter.key}
              onClick={() => setStatus(filter.key)}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      <div className="history__box history__table-box">
        <table>
          <thead>
            <tr>
              <th>วันที่</th>
              <th>สมาชิก</th>
              <th>รายการ</th>
              <th>ยอดรวม</th>
              <th>ชำระแล้ว</th>
              <th>คงเหลือ</th>
              <th>เซ็น</th>
              <th>สถานะ</th>
            </tr>
          </thead>
          <tbody>
            {visibleSales.map((sale) => {
              const saleStatus = getSaleStatus(sale);
              const remaining = sale.total - sale.paid;
              return (
                <tr key={sale.id}>
                  <td className="history__date">{sale.date}</td>
                  <td className="history__strong">{memberName(sale.memberId)}</td>
                  <td className="history__items">
                    {sale.items.map((item) => `${item.name} ×${item.qty}`).join(", ")}
                  </td>
                  <td className="history__strong">{baht(sale.total)}</td>
                  <td className="history__green">{baht(sale.paid)}</td>
                  <td className={remaining > 0 ? "history__red" : "history__green"}>
                    {baht(remaining)}
                  </td>
                  {/* ยังไม่มีระบบลายเซ็น */}
                  <td>
                    <span className="history__sign">-</span>
                  </td>
                  <td>
                    <span className={`history__status history__status--${saleStatus}`}>
                      {STATUS_LABELS[saleStatus]}
                    </span>
                  </td>
                </tr>
              );
            })}
            {visibleSales.length === 0 && (
              <tr>
                <td colSpan={8} className="history__empty">ไม่พบรายการ</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
