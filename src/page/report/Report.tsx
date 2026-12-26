import { useState } from "react";
import type { SaleRecord } from "../history/historyData";
import type { StoreMember } from "../member/memberData";
import type { StoreProduct } from "../product/productData";
import {
  getBestSellers,
  getMemberDebts,
  getMonthlySummaries,
  getPeriodSummaries,
  type ProfitSummary,
} from "./reportData";
import "./Report.css";

interface ReportProps {
  sales: SaleRecord[];
  products: StoreProduct[];
  members: StoreMember[];
}

type Tab = "profit" | "bestSeller" | "debt";

const TABS: { key: Tab; label: string }[] = [
  { key: "profit", label: "กำไร-ขาดทุน" },
  { key: "bestSeller", label: "สินค้าขายดี" },
  { key: "debt", label: "ค้างชำระ" },
];

const baht = (value: number) =>
  `฿${value.toLocaleString("th-TH", { maximumFractionDigits: 2 })}`;

const profitPercent = ({ revenue, cost, profit }: ProfitSummary) => {
  if (revenue > 0) return `${Math.round((profit / revenue) * 100)}%`;
  return cost > 0 ? "-" : "0%";
};

const tone = (profit: number) => (profit < 0 ? "report__red" : "report__green");

function ProfitTab({ sales }: { sales: SaleRecord[] }) {
  const now = new Date();
  return (
    <>
      <div className="report__cards">
        {getPeriodSummaries(sales, now).map((period) => (
          <section key={period.label} className="report__box">
            <h2>{period.label}</h2>
            <p>รายรับ</p>
            <strong>{baht(period.revenue)}</strong>
            <p>ต้นทุน</p>
            <strong className="report__muted">{baht(period.cost)}</strong>
            <hr />
            <p>กำไร</p>
            <strong className={`report__profit ${tone(period.profit)}`}>{baht(period.profit)}</strong>
          </section>
        ))}
      </div>
      <p className="report__note">
        รายรับคิดจากเงินที่รับมาแล้ว ส่วนต้นทุนรวมสินค้าที่ขายไปแต่ยังค้างชำระ
      </p>

      <section className="report__box">
        <h2>กำไรรายเดือน (12 เดือน)</h2>
        <div className="report__scroll">
          <table>
            <thead>
              <tr>
                <th>เดือน</th>
                <th>รายรับ</th>
                <th>ต้นทุน</th>
                <th>กำไร</th>
                <th>%กำไร</th>
              </tr>
            </thead>
            <tbody>
              {getMonthlySummaries(sales, now).map((month) => (
                <tr key={month.key}>
                  <td>{month.label}</td>
                  <td>{baht(month.revenue)}</td>
                  <td>{baht(month.cost)}</td>
                  <td className={tone(month.profit)}>{baht(month.profit)}</td>
                  <td>
                    <span className={`report__pill ${tone(month.profit)}`}>{profitPercent(month)}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

function BestSellerTab({ sales, products }: { sales: SaleRecord[]; products: StoreProduct[] }) {
  const bestSellers = getBestSellers(sales);
  return (
    <section className="report__box">
      <h2>อันดับสินค้าขายดี</h2>
      <div className="report__scroll">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>สินค้า</th>
              <th>หมวด</th>
              <th>จำนวนขาย</th>
              <th>รายรับ</th>
              <th>สต็อก</th>
            </tr>
          </thead>
          <tbody>
            {bestSellers.map((item, index) => {
              const product = products.find(({ name }) => name === item.name);
              return (
                <tr key={item.name}>
                  <td className={index < 3 ? "report__top" : "report__muted"}>
                    {index < 3 && "🏆 "}
                    {index + 1}
                  </td>
                  <td className="report__strong">{item.name}</td>
                  <td>
                    {product?.category ? (
                      <span className="report__pill report__pill--category">{product.category}</span>
                    ) : (
                      "-"
                    )}
                  </td>
                  <td>
                    <span className="report__strong">{item.qty}</span> ชิ้น
                  </td>
                  <td>{baht(item.revenue)}</td>
                  <td>
                    {product ? (
                      <span
                        className={`report__pill ${product.stock > 0 ? "report__green" : "report__red"}`}
                      >
                        {product.stock}
                      </span>
                    ) : (
                      "-"
                    )}
                  </td>
                </tr>
              );
            })}
            {bestSellers.length === 0 && (
              <tr>
                <td colSpan={6} className="report__empty">ยังไม่มีการขาย</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function DebtTab({ sales, members }: { sales: SaleRecord[]; members: StoreMember[] }) {
  const debts = getMemberDebts(sales);
  const totalOwed = debts.reduce((sum, debt) => sum + debt.owed, 0);
  return (
    <section className="report__box">
      <div className="report__title-row">
        <h2>สมาชิกที่ค้างชำระ ({debts.length} คน)</h2>
        <span>
          รวม <strong className={totalOwed > 0 ? "report__red" : "report__green"}>{baht(totalOwed)}</strong>
        </span>
      </div>
      <div className="report__scroll">
        <table>
          <thead>
            <tr>
              <th>สมาชิก</th>
              <th>หน่วย</th>
              <th>บิลที่ค้าง</th>
              <th>วงเงินเครดิต</th>
              <th>ค้างชำระ</th>
            </tr>
          </thead>
          <tbody>
            {debts.map((debt) => {
              const member = members.find(({ id }) => id === debt.memberId);
              return (
                <tr key={debt.memberId}>
                  <td className="report__strong">{member?.name ?? "ไม่พบสมาชิก"}</td>
                  <td>{member?.unit ?? "-"}</td>
                  <td>{debt.billCount} บิล</td>
                  <td>{member ? baht(member.creditLimit) : "-"}</td>
                  <td className="report__red">{baht(debt.owed)}</td>
                </tr>
              );
            })}
            {debts.length === 0 && (
              <tr>
                <td colSpan={5} className="report__empty">ไม่มีสมาชิกค้างชำระ</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default function Report({ sales, products, members }: ReportProps) {
  const [tab, setTab] = useState<Tab>("profit");

  return (
    <div className="report">
      <h1>รายงานสรุป</h1>
      <div className="report__tabs" role="group" aria-label="ประเภทรายงาน">
        {TABS.map(({ key, label }) => (
          <button key={key} type="button" aria-pressed={tab === key} onClick={() => setTab(key)}>
            {label}
          </button>
        ))}
      </div>

      {tab === "profit" && <ProfitTab sales={sales} />}
      {tab === "bestSeller" && <BestSellerTab sales={sales} products={products} />}
      {tab === "debt" && <DebtTab sales={sales} members={members} />}
    </div>
  );
}
