import { useEffect, useState, type CSSProperties } from "react";
import Menubar from "../../component/common/Menubar";
import {
  ClockCircleOutlined,
  CreditCardOutlined,
  EditOutlined,
  RiseOutlined,
} from "@ant-design/icons";
import { SaleAPI } from "../../api/agent";
import Members from "../member/Members";
import { mockMembers } from "../member/memberData";
import Overdue from "../overdue/Overdue";
import Products from "../product/Products";
import {
  loadCatalog,
  mockCategories,
  mockProducts,
  type ProductCategory,
  type StoreProduct,
} from "../product/productData";
import {
  applyPayment,
  buildOverdueRecords,
  countOverdue,
  getRemaining,
  type OverdueRecord,
} from "../overdue/overdueData";
import RecentSales from "../history/RecentSales";
import SaleHistory from "../history/SaleHistory";
import { fromBackendSale, mockSales, type SaleRecord } from "../history/historyData";
import Report from "../report/Report";
import {
  getBestSellers,
  getMonthlySummaries,
  getPeriodSummaries,
  type PeriodKey,
} from "../report/reportData";
import { Seller } from "../seller/Seller";
import Users from "../user/Users";

export default function Overview() {
  const [DateTimeNow] = useState(
    new Date().toLocaleString("th-TH", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }),
  );

  const [active, setActive] = useState("ภาพรวม");

  const [members, setMembers] = useState(mockMembers);
  const [sales, setSales] = useState(mockSales);
  const overdueRecords = buildOverdueRecords(sales);

  const handleOverduePay = (record: OverdueRecord, amount: number) => {
    setSales((prev) => applyPayment(prev, record, amount));
  };


  const [products, setProducts] = useState<StoreProduct[]>(mockProducts);
  const [categories, setCategories] = useState<ProductCategory[]>(mockCategories);
  const [isBackendConnected, setIsBackendConnected] = useState<boolean | null>(null);

  // Function to load products and sales from Backend API
  const loadData = async () => {
    try {
      const [catalog, saleList] = await Promise.all([loadCatalog(), SaleAPI.getAll()]);
      setProducts(catalog.products);
      setCategories(catalog.categories);
      setSales(saleList.map(fromBackendSale));
      setIsBackendConnected(true);
    } catch (err) {
      console.warn("Backend API not reachable or error, using mock data:", err);
      // อยู่โหมดจำลองอยู่แล้ว ให้คงข้อมูลที่แก้ไขไว้
      if (isBackendConnected) {
        setProducts(mockProducts);
        setCategories(mockCategories);
        setSales(mockSales);
      }
      setIsBackendConnected(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  /** บิลที่บันทึกใน Backend แล้วให้โหลดใหม่ ส่วนบิลโหมดจำลองเก็บไว้ในหน้าเว็บ */
  const handleSold = (mockSale?: Omit<SaleRecord, "id">) => {
    if (!mockSale) {
      loadData();
      return;
    }
    setSales((prev) => [
      ...prev,
      { ...mockSale, id: Math.max(0, ...prev.map((sale) => sale.id)) + 1 },
    ]);
  };

  const PERIODS: { key: PeriodKey; label: string }[] = [
    { key: "day", label: "วันนี้" },
    { key: "week", label: "สัปดาห์" },
    { key: "month", label: "เดือนนี้" },
    { key: "year", label: "ปีนี้" },
  ];
 
  // ตัวเลขหน้าภาพรวม คำนวณจากประวัติการขายชุดเดียวกับหน้ารายงาน
  const now = new Date();
  const DATA = {
    summary: getPeriodSummaries(sales, now),
    debt: {
      total: overdueRecords.reduce((sum, record) => sum + getRemaining(record), 0),
      count: countOverdue(overdueRecords),
    },
    monthly: getMonthlySummaries(sales, now)
      .slice(-6)
      .map((month) => ({ label: month.label, value: month.revenue })),
    topProducts: getBestSellers(sales).slice(0, 5),
  };
 
  const C = {
    navy: "#0f2444",
    amber: "#e8a93a",
    red: "#ef4444",
    slate: "#64748b",
    track: "#e2e8f0",
    bg: "#eef1f6",
  };
 
  const MEDALS = ["🥇", "🥈", "🥉"];
  const baht = (n: number) => `฿${n.toLocaleString("th-TH")}`;
 
  const card: CSSProperties = {
    background: "#fff",
    borderRadius: 16,
    boxShadow: "0 1px 3px rgba(15,36,68,.08)",
  };
 
  const [dashPeriod, setDashPeriod] = useState<PeriodKey>("month");
 
  // inline ใช้ media query ไม่ได้ จึงอ่านความกว้างหน้าจอเอง
  const [width, setWidth] = useState(
    typeof window === "undefined" ? 1400 : window.innerWidth,
  );
  useEffect(() => {
    const onResize = () => setWidth(window.innerWidth);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
 
  const { revenue = 0, profit = 0 } =
    DATA.summary.find((period) => period.key === dashPeriod) ?? {};
  const statCols = width <= 700 ? 1 : width <= 1200 ? 2 : 4;
  const panelCols = width <= 1100 ? 1 : 2;
  const maxMonthly = Math.max(...DATA.monthly.map((m) => m.value), 1);
  const maxQty = Math.max(...DATA.topProducts.map((p) => p.qty), 1);
 
  const stats = [
    { label: "รายรับ", icon: <ClockCircleOutlined style={{ fontSize: 17 }} />, value: baht(revenue), accent: C.navy, ring: false },
    {
      label: "กำไร",
      icon: <RiseOutlined style={{ fontSize: 17 }} />,
      value: `฿${profit < 0 ? "-" : ""}${Math.abs(profit).toLocaleString("th-TH")}`,
      accent: C.amber,
      ring: true,
    },
    { label: "ค้างชำระรวม", icon: <CreditCardOutlined style={{ fontSize: 17 }} />, value: baht(DATA.debt.total), accent: C.red, ring: false },
    {
      label: "ค้างชำระ (รายการ)",
      icon: <EditOutlined style={{ fontSize: 17 }} />,
      value: `${DATA.debt.count} รายการ`,
      accent: C.slate,
      ring: false,
    },
  ];

  return (
    <div>
      <div
        style={{ display: "flex", height: "100vh", backgroundColor: "#f9fcfd" }}
      >
        <div>
          <Menubar active={active} setActive={setActive} overdueCount={countOverdue(overdueRecords)} />
        </div>

        <div
          style={{
            flex: 4,
            backgroundColor: "#ffffff",
            width: "100%",
            height: "7vh",
            borderBottom:'1px solid #cecece',
            boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              height: "100%",
              marginLeft: 20,
              marginRight: 20,
            }}
          >
            <p style={{ fontSize: 16, color: "#2d2d2d" }}>{active}</p>
            <p style={{ fontSize: 16, color: "#2d2d2d" }}>{DateTimeNow}</p>
          </div>

            {active === "สินค้า" && (
              <Products
                products={products}
                categories={categories}
                setProducts={setProducts}
                isBackendConnected={isBackendConnected}
                onReload={loadData}
              />
            )}

            {active === "สมาชิก" && (
              <Members members={members} setMembers={setMembers} overdueRecords={overdueRecords} />
            )}

            {active === "ค้างชำระ" && (
              <Overdue records={overdueRecords} members={members} onPay={handleOverduePay} />
            )}

            {active === "ประวัติ" && <SaleHistory sales={sales} members={members} />}

            {active === "รายงาน" && (
              <Report sales={sales} products={products} members={members} />
            )}

            {active === "ผู้ใช้" && <Users />}

            {active === "ภาพรวม" && (
              <div>
                  <div
                style={{
                  boxSizing: "border-box",
                  height: "93vh",
                  overflowY: "auto",
                  padding: width <= 700 ? 16 : 24,
                  background: C.bg,
                  color: C.navy,
                  fontFamily: "'IBM Plex Sans Thai', 'Noto Sans Thai', system-ui, sans-serif",
                }}
              >
                {/* หัวข้อ + แท็บช่วงเวลา */}
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 12,
                    marginBottom: 20,
                  }}
                >
                  <h1 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>ภาพรวมร้านค้า PX</h1>
                  <div role="tablist" aria-label="ช่วงเวลา" style={{ display: "flex", gap: 4 }}>
                    {PERIODS.map((p) => {
                      const on = p.key === dashPeriod;
                      return (
                        <button
                          key={p.key}
                          role="tab"
                          aria-selected={on}
                          onClick={() => setDashPeriod(p.key)}
                          style={{
                            border: 0,
                            cursor: "pointer",
                            padding: "8px 16px",
                            borderRadius: 8,
                            font: "inherit",
                            fontSize: 14,
                            fontWeight: 500,
                            background: on ? C.navy : "transparent",
                            color: on ? "#fff" : C.slate,
                            transition: "background .15s, color .15s",
                          }}
                        >
                          {p.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
 
                {/* การ์ดสรุป */}
                <div
                  style={{
                    display: "grid",
                    gap: 16,
                    marginBottom: 20,
                    gridTemplateColumns: `repeat(${statCols}, 1fr)`,
                  }}
                >
                  {stats.map((s) => (
                    <div
                      key={s.label}
                      style={{
                        ...card,
                        padding: 20,
                        borderLeft: `4px solid ${s.accent}`,
                        ...(s.ring
                          ? { outline: "1.5px solid rgba(232,169,58,.35)", outlineOffset: -1.5 }
                          : {}),
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          fontSize: 14,
                          fontWeight: 500,
                          color: C.slate,
                        }}
                      >
                        <span>{s.label}</span>
                        <span style={{ color: s.accent, display: "flex" }}>{s.icon}</span>
                      </div>
                      <div
                        style={{
                          marginTop: 16,
                          fontSize: 30,
                          fontWeight: 700,
                          letterSpacing: "-0.01em",
                          color: s.accent,
                        }}
                      >
                        {s.value}
                      </div>
                    </div>
                  ))}
                </div>
 
                {/* กราฟรายเดือน + สินค้าขายดี */}
                <div style={{ display: "grid", gap: 16, gridTemplateColumns: `repeat(${panelCols}, 1fr)` }}>
                  <section style={{ ...card, padding: 24 }}>
                    <h2 style={{ margin: "0 0 16px", fontSize: 14, fontWeight: 600 }}>
                      รายรับรายเดือน (6 เดือนล่าสุด)
                    </h2>
                    <div style={{ display: "flex", alignItems: "flex-end", gap: 12, height: 210 }}>
                      {DATA.monthly.map((m) => {
                        const h = m.value === 0 ? 8 : Math.max(10, (m.value / maxMonthly) * 150);
                        return (
                          <div
                            key={m.label}
                            style={{
                              flex: 1,
                              display: "flex",
                              flexDirection: "column",
                              alignItems: "center",
                              justifyContent: "flex-end",
                            }}
                          >
                            <span style={{ marginBottom: 6, fontSize: 10, color: C.slate }}>
                              {baht(m.value)}
                            </span>
                            <div
                              style={{
                                width: "100%",
                                height: h,
                                background: C.navy,
                                borderRadius: "6px 6px 0 0",
                              }}
                            />
                            <span style={{ marginTop: 8, fontSize: 11, color: C.slate }}>{m.label}</span>
                          </div>
                        );
                      })}
                    </div>
                  </section>
 
                  <section style={{ ...card, padding: 24 }}>
                    <h2 style={{ margin: "0 0 16px", fontSize: 14, fontWeight: 600 }}>สินค้าขายดี</h2>
                    <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 16 }}>
                      {DATA.topProducts.map((p, i) => (
                        <li key={p.name}>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              marginBottom: 6,
                              fontSize: 12,
                              fontWeight: i === 0 ? 700 : 500,
                            }}
                          >
                            <span>
                              {MEDALS[i] ?? `${i + 1}.`} {p.name}
                            </span>
                            <span style={{ fontWeight: 500, color: C.slate }}>{p.qty} ชิ้น</span>
                          </div>
                          <div style={{ height: 8, background: C.track, borderRadius: 999, overflow: "hidden" }}>
                            <div
                              style={{
                                height: "100%",
                                width: `${(p.qty / maxQty) * 100}%`,
                                background: i === 0 ? C.amber : C.navy,
                                borderRadius: 999,
                              }}
                            />
                          </div>
                        </li>
                      ))}
                    </ul>
                  </section>
                </div>

                <RecentSales sales={sales} members={members} />
              </div>
              </div>
            )}
            {active === "ขายสินค้า" && (
            <Seller onSold={handleSold} />
            )}
        </div>
      </div>
    </div>
  );
}
