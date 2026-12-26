import { getMemberName, type StoreMember } from "../member/memberData";
import { getSaleStatus, sortByNewest, STATUS_LABELS, type SaleRecord } from "./historyData";
import "./SaleHistory.css";

interface RecentSalesProps {
  sales: SaleRecord[];
  members: StoreMember[];
}

const RECENT_COUNT = 5;

const baht = (value: number) =>
  `฿${value.toLocaleString("th-TH", { maximumFractionDigits: 2 })}`;

export default function RecentSales({ sales, members }: RecentSalesProps) {
  const recentSales = sortByNewest(sales).slice(0, RECENT_COUNT);

  return (
    <section className="history__box history__recent">
      <h2>รายการล่าสุด</h2>
      <div className="history__scroll">
        <table>
          <thead>
            <tr>
              <th>วันที่</th>
              <th>สมาชิก</th>
              <th>ยอดรวม</th>
              <th>ชำระแล้ว</th>
              <th>คงเหลือ</th>
              <th>สถานะ</th>
            </tr>
          </thead>
          <tbody>
            {recentSales.map((sale) => {
              const status = getSaleStatus(sale);
              const remaining = sale.total - sale.paid;
              return (
                <tr key={sale.id}>
                  <td className="history__date">{sale.date}</td>
                  <td className="history__strong">{getMemberName(members, sale.memberId)}</td>
                  <td className="history__strong">{baht(sale.total)}</td>
                  <td className="history__green">{baht(sale.paid)}</td>
                  <td className={remaining > 0 ? "history__red" : "history__green"}>
                    {baht(remaining)}
                  </td>
                  <td>
                    <span className={`history__status history__status--${status}`}>
                      {STATUS_LABELS[status]}
                    </span>
                  </td>
                </tr>
              );
            })}
            {recentSales.length === 0 && (
              <tr>
                <td colSpan={6} className="history__empty">ยังไม่มีรายการ</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
