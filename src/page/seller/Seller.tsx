import { useEffect, useState, type CSSProperties } from "react";
import Menubar from "../../component/common/Menubar";
import AutoComplete from "antd/es/auto-complete/AutoComplete";
import {
  ClockCircleOutlined,
  CreditCardOutlined,
  EditOutlined,
  ReloadOutlined,
  RiseOutlined,
  DeleteOutlined,
  CheckCircleOutlined,
  DisconnectOutlined,
} from "@ant-design/icons";
import { Select, message, Spin, Tooltip, Tag } from "antd";
import { ProductAPI, SaleAPI, PaymentMethod } from "../../api/agent";
import Members from "../member/Members";
import { mockMembers } from "../member/memberData";
import Overdue from "../overdue/Overdue";
import Products from "../product/Products";
import { fromBackendProduct, mockProducts, type StoreProduct } from "../product/productData";
import {
  applyPayment,
  buildOverdueRecords,
  countOverdue,
  type OverdueRecord,
} from "../overdue/overdueData";
import SaleHistory from "../history/SaleHistory";
import { mockSales, toDateKey } from "../history/historyData";
import Report from "../report/Report";

export default function Seller() {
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

  const DtoUserName = members.map((member) => ({ value: member.name }));

  const [searchValue, setSearchValue] = useState("");
  const [searchProduct, setSearchProduct] = useState("");

  const handleResetSearch = () => {
    setSearchValue("");
    setIsSelected(false);
  };

  const handleResetSearchProduct = () => {
    setSearchProduct("");
  };

  const [products, setProducts] = useState<StoreProduct[]>(mockProducts);
  const [isLoadingProducts, setIsLoadingProducts] = useState(false);
  const [isBackendConnected, setIsBackendConnected] = useState<boolean | null>(null);

  // Cart & Checkout state
  const [cart, setCart] = useState<{ id: number; name: string; price: number; qty: number; maxStock: number }[]>([]);
  const [cashReceived, setCashReceived] = useState<number | string>("");
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  // Function to load products from Backend API
  const loadProducts = async () => {
    setIsLoadingProducts(true);
    try {
      const data = await ProductAPI.getAll();
      setProducts(data.map(fromBackendProduct));
      setIsBackendConnected(true);
    } catch (err) {
      console.warn("Backend API not reachable or error, using mock data:", err);
      // อยู่โหมดจำลองอยู่แล้ว ให้คงข้อมูลที่แก้ไขไว้
      if (isBackendConnected) setProducts(mockProducts);
      setIsBackendConnected(false);
    } finally {
      setIsLoadingProducts(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const DtoProductName = products.map((p) => ({ value: p.name }));

  const addToCart = (product: any) => {
    if (product.stock <= 0) {
      message.warning("สินค้าหมดสต็อก");
      return;
    }
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        if (existing.qty >= product.stock) {
          message.warning(`สินค้ามีจำนวนคงเหลือเพียง ${product.stock} ชิ้น`);
          return prev;
        }
        return prev.map((item) =>
          item.id === product.id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [
        ...prev,
        { id: product.id, name: product.name, price: product.price, qty: 1, maxStock: product.stock },
      ];
    });
  };

  const updateCartQty = (id: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.id === id) {
            const newQty = item.qty + delta;
            if (newQty > item.maxStock) {
              message.warning(`สินค้ามีจำนวนจำกัดเพียง ${item.maxStock} ชิ้น`);
              return item;
            }
            return newQty > 0 ? { ...item, qty: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as any
    );
  };

  const removeFromCart = (id: number) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const totalAmount = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  const handleCheckout = async () => {
    if (cart.length === 0) {
      message.warning("กรุณาเลือกสินค้าลงตะกร้าก่อนชำระเงิน");
      return;
    }
    const numCash = cashReceived === "" ? totalAmount : Number(cashReceived);
    if (numCash < totalAmount) {
      message.error("จำนวนเงินที่รับมาน้อยกว่ายอดรวม");
      return;
    }

    setIsCheckingOut(true);
    try {
      if (isBackendConnected) {
        await SaleAPI.checkout({
          paymentMethod: PaymentMethod.Cash,
          items: cart.map((item) => ({
            productId: item.id,
            qty: item.qty,
          })),
        });
        message.success(
          `ชำระเงินสำเร็จ! เงินทอน: ฿${(numCash - totalAmount).toLocaleString("th-TH")}`
        );
        await loadProducts(); // Refresh stock
      } else {
        message.success(
          `[โหมดจำลอง] ชำระเงินสำเร็จ! เงินทอน: ฿${(numCash - totalAmount).toLocaleString("th-TH")}`
        );
      }
      setSales((prev) => [
        ...prev,
        {
          id: Math.max(0, ...prev.map((sale) => sale.id)) + 1,
          date: toDateKey(new Date()),
          memberId: members.find((member) => member.name === searchValue.trim())?.id,
          items: cart.map((item) => ({
            name: item.name,
            qty: item.qty,
            price: item.price,
            cost: products.find((product) => product.id === item.id)?.cost ?? 0,
          })),
          total: totalAmount,
          paid: totalAmount,
        },
      ]);
      setCart([]);
      setCashReceived("");
      handleResetSearch(); // ไม่ให้ชื่อผู้ซื้อค้างไปบิลถัดไป
    } catch (err: any) {
      message.error(`การชำระเงินขัดข้อง: ${err?.message || "กรุณาลองใหม่อีกครั้ง"}`);
    } finally {
      setIsCheckingOut(false);
    }
  };

  const { Option } = Select;

  const categories = [
    { id: 0, name: "ทั้งหมด" },
    { id: 1, name: "เครื่องดื่ม" },
    { id: 2, name: "อาหาร" },
    { id: 3, name: "ของใช้" },
  ];

  const [category, setCategory] = useState(0);

  const [isSelected, setIsSelected] = useState(false);




  
type Period = "day" | "week" | "month" | "year";
 
  const PERIODS: { key: Period; label: string }[] = [
    { key: "day", label: "วันนี้" },
    { key: "week", label: "สัปดาห์" },
    { key: "month", label: "เดือนนี้" },
    { key: "year", label: "ปีนี้" },
  ];
 
  // ---- ข้อมูลตัวอย่าง: เปลี่ยนเป็นข้อมูลจริงจาก API / state ของคุณ ----
  const DATA = {
    summary: {
      day: { revenue: 0, profit: 0 },
      week: { revenue: 44, profit: -60 },
      month: { revenue: 270, profit: -264 },
      year: { revenue: 314, profit: -310 },
    } as Record<Period, { revenue: number; profit: number }>,
    debt: { total: 449, count: 3 },
    monthly: [
      { label: "ม.ค.", value: 0 },
      { label: "ก.พ.", value: 0 },
      { label: "มี.ค.", value: 0 },
      { label: "เม.ย.", value: 0 },
      { label: "พ.ค.", value: 44 },
      { label: "มิ.ย.", value: 270 },
    ],
    topProducts: [
      { name: "โค้ก 325ml", qty: 10 },
      { name: "น้ำดื่ม 600ml", qty: 8 },
      { name: "มาม่าต้มยำ", qty: 7 },
      { name: "บุหรี่ธรรมดา", qty: 5 },
      { name: "น้ำแข็ง 1kg", qty: 2 },
    ],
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
 
  const [dashPeriod, setDashPeriod] = useState<Period>("month");
 
  // inline ใช้ media query ไม่ได้ จึงอ่านความกว้างหน้าจอเอง
  const [width, setWidth] = useState(
    typeof window === "undefined" ? 1400 : window.innerWidth,
  );
  useEffect(() => {
    const onResize = () => setWidth(window.innerWidth);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
 
  const { revenue, profit } = DATA.summary[dashPeriod];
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
                setProducts={setProducts}
                isBackendConnected={isBackendConnected}
                onReload={loadProducts}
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

            {active === "ภาพรวม" && (
              <div>
                  <div
                style={{
                  boxSizing: "border-box",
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
              </div>
              </div>
            ) || active === "ขายสินค้า" && (
              <div>
                  <div style={{display:'flex',justifyContent:'space-between'}}>
            
            <div>
               {/* <div
                        style={{
                          paddingLeft: 40,
                          paddingTop: 40,
                          paddingRight: 40,
                          paddingBottom: 20,
                          display: "flex",
                        }}
                      >
                        <span
                          style={{ fontSize: 17, fontWeight: "bolder", marginRight: 15 }}
                        >
                          ชื่อผู้ซื้อสินค้า
                        </span>

                        <div
                          style={{
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "center",
                            marginTop: -15,
                            marginRight: 20,
                            width: 280,
                            height: 55,
                            backgroundColor: "#ffffff",
                            borderRadius: 15,
                            border: "1px solid #c2c2c2",
                            boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
                          }}
                        >
                          <AutoComplete
                            style={{ width: 250, height: 35 }}
                            options={DtoUserName}
                            placeholder="กรอกชื้อผู้ซื้อสินค้า"
                            value={searchValue}
                            onChange={(value) => setSearchValue(value)}
                            // disabled={searchValue !== ""}
                            showSearch={{
                              filterOption: (inputValue, option) =>
                                option!.value
                                  .toUpperCase()
                                  .includes(inputValue.toUpperCase()),
                            }}
                          />
                        </div>

                        <div
                          style={{
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "center",
                            width: 50,
                            height: 50,
                            marginTop: -10,
                            backgroundColor: "#ffffff",
                            borderRadius: 5,
                            cursor: "pointer",
                            border: "1px solid #c2c2c2",
                          }}
                          onClick={handleResetSearch}
                        >
                          <ReloadOutlined style={{ fontSize: 25 }} />
                        </div>
                      
            </div> */}
               <div>
            <div style={{ paddingLeft: 40, display: "flex", alignItems: "center", gap: 15, paddingTop: 40 }}>
              <p
                style={{
                  margin: 0,
                  fontSize: 23,
                  fontWeight: "bold",
                  textDecoration: "underline",
                }}
              >
                รายการสินค้า
              </p>
              {isBackendConnected === true && (
                <Tag color="success" icon={<CheckCircleOutlined />}>
                  API: เชื่อมต่อแล้ว ({products.length} รายการ)
                </Tag>
              )}
              {isBackendConnected === false && (
                <Tooltip title="ไม่สามารถเชื่อมต่อ http://localhost:5123 ได้ กำลังใช้ข้อมูลจำลองแทน">
                  <Tag color="warning" icon={<DisconnectOutlined />}>
                    API: โหมดจำลอง
                  </Tag>
                </Tooltip>
              )}
            </div>

            <div style={{ display: "flex", alignItems: "center" }}>
              {/* Dropdown */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  width: 180,
                  height: 50,
                  backgroundColor: "#ffffff",
                  marginLeft: 40,
                  marginTop: 20,
                  marginRight: 10,
                  borderRadius: 10,
                  border: "1px solid #c2c2c2",
                  boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
                  padding: "0 10px",
                }}
              >
                <Select
                  value={category}
                  onChange={(value) => setCategory(value)}
                  style={{ width: "100%" }}
                >
                  {categories.map((item) => (
                    <Option key={item.id} value={item.id}>
                      {item.name}
                    </Option>
                  ))}
                </Select>
              </div>

              {/* Search */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  width: 290,
                  height: 50,
                  backgroundColor: "#ffffff",
                  marginTop: 20,
                  marginRight: 20,
                  borderRadius: 10,
                  border: "1px solid #c2c2c2",
                  boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
                }}
              >
                <AutoComplete
                  style={{ width: 260, fontSize: 18, height: 35 }}
                  options={DtoProductName}
                  placeholder="กรอกชื่อสินค้า"
                  value={searchProduct}
                  onChange={(value) => setSearchProduct(value)}
                  filterOption={(inputValue, option) =>
                    option!.value
                      .toUpperCase()
                      .includes(inputValue.toUpperCase())
                  }
                />
              </div>

              {/* Reset / Reload API */}
              <Tooltip title="โหลดข้อมูลสินค้าใหม่จาก Backend API">
                <div
                  style={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    width: 50,
                    height: 50,
                    marginTop: 20,
                    backgroundColor: "#ffffff",
                    borderRadius: 5,
                    cursor: "pointer",
                    border: "1px solid #c2c2c2",
                  }}
                  onClick={() => {
                    handleResetSearchProduct();
                    loadProducts();
                  }}
                >
                  <ReloadOutlined spin={isLoadingProducts} style={{ fontSize: 22 }} />
                </div>
              </Tooltip>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(4, 1fr)",
                gap: 20,
                backgroundColor: "#ffffff",
                borderRadius: 10,
                width: 700,
                marginLeft: 40,
                marginTop: 25,
                padding: 30,
                border: "1px solid #c2c2c2",
                boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
                minHeight: 250,
                maxHeight: 400,
                overflowY: "auto",
              }}
            >
              {isLoadingProducts ? (
                <div style={{ gridColumn: "span 4", textAlign: "center", padding: 40 }}>
                  <Spin tip="กำลังโหลดสินค้าจาก API..." />
                </div>
              ) : (
                products
                  .filter((item) =>
                    item.name.toLowerCase().includes(searchProduct.toLowerCase())
                  )
                  .map((item) => (
                    <div
                      key={item.id}
                      onClick={() => addToCart(item)}
                      style={{
                        backgroundColor: "#e9edf2",
                        borderRadius: 15,
                        padding: 15,
                        cursor: "pointer",
                        transition: "0.2s",
                        boxShadow: "0 4px 10px rgba(0,0,0,0.05)",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        opacity: item.stock <= 0 ? 0.6 : 1,
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = "scale(1.03)";
                        e.currentTarget.style.backgroundColor = "#dbeafe";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = "scale(1)";
                        e.currentTarget.style.backgroundColor = "#e9edf2";
                      }}
                    >
                      <p style={{ margin: 0, fontWeight: "bold", fontSize: 16 }}>
                        {item.name}
                      </p>

                      <p
                        style={{
                          margin: "5px 0",
                          fontSize: 18,
                          fontWeight: "bold",
                          color: "#1e3a5f",
                        }}
                      >
                        ฿{item.price}
                      </p>

                      <p style={{ margin: 0, color: item.stock > 0 ? "#6b7280" : "#ef4444" }}>
                        {item.stock > 0 ? `คงเหลือ ${item.stock}` : "สินค้าหมด"}
                      </p>
                    </div>
                  ))
              )}
            </div>
          </div>
            </div>
      


              <div style={{
                          paddingTop: 40,
                          paddingRight: 40,
                          display: "flex",
                        }}>
                    <div
                        style={{
                          width: 360,
                          background: '#f8fafc',
                          borderRadius: 20,
                          padding: 20,
                          border: '1px solid #e5e7eb',
                          boxShadow: '0 10px 25px rgba(0,0,0,0.08)'
                        }}
                      >
                        {/* Header */}
                        <div style={{ marginBottom: 15 }}>
                          <p style={{ margin: 0, fontSize: 20, fontWeight: 'bold', color: '#0f172a' }}>
                            รายการที่เลือก
                          </p>
                        </div>

                        {/* Member */}
                        <div style={{ marginBottom: 20}}>
                          <p style={{ marginBottom: 5, fontSize: 14, color: '#475569' }}>
                            ชื่อผู้ซื้อสินค้า
                          </p>

                            <div style={{display:'flex'}}>
                                <div style={{paddingRight:10}}>
                                     <AutoComplete
                            style={{ width: 270, height: 40,border:'1px solid #b1cbfd'}}
                            options={DtoUserName}
                            placeholder="- กรอกชื้อผู้ซื้อสินค้า -"
                            value={searchValue}
                            onChange={(value) => {
                              setSearchValue(value);
                              setIsSelected(false);
                            }}

                            onSelect={(value) =>{
                              setSearchValue(value);
                              setIsSelected(true);
                            }}
                            
                            disabled={isSelected}
                            showSearch={{
                              filterOption: (inputValue, option) =>
                                option!.value
                                  .toUpperCase()
                                  .includes(inputValue.toUpperCase()),
                            }}
                          />
                                </div>
                         
                             <div
                          style={{
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "center",
                            width: 40,
                            height: 40,
                            backgroundColor: "#ffffff",
                            borderRadius: 5,
                            cursor: "pointer",
                            border: "1px solid #c2c2c2",
                          }}
                          onClick={handleResetSearch}
                        >
                          <ReloadOutlined style={{ fontSize: 17 }} />
                        </div>
                            </div>

                        </div>
                        

                        {/* Cart List */}
                        {cart.length === 0 ? (
                          <div
                            style={{
                              height: 180,
                              display: 'flex',
                              flexDirection: 'column',
                              justifyContent: 'center',
                              alignItems: 'center',
                              color: '#94a3b8',
                              borderRadius: 15,
                              background: '#f1f5f9',
                            }}
                          >
                            <div style={{ fontSize: 40 }}>🛒</div>
                            <p style={{ marginTop: 10 }}>คลิกเลือกสินค้าเพื่อเพิ่มลงตะกร้า</p>
                          </div>
                        ) : (
                          <div
                            style={{
                              maxHeight: 220,
                              overflowY: 'auto',
                              borderRadius: 12,
                              background: '#ffffff',
                              border: '1px solid #e2e8f0',
                              padding: '10px 12px',
                            }}
                          >
                            {cart.map((item) => (
                              <div
                                key={item.id}
                                style={{
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  alignItems: 'center',
                                  padding: '8px 0',
                                  borderBottom: '1px solid #f1f5f9',
                                }}
                              >
                                <div style={{ flex: 1, marginRight: 10 }}>
                                  <p style={{ margin: 0, fontWeight: 600, fontSize: 14, color: '#1e293b' }}>
                                    {item.name}
                                  </p>
                                  <p style={{ margin: 0, fontSize: 12, color: '#64748b' }}>
                                    ฿{item.price} x {item.qty} = ฿{item.price * item.qty}
                                  </p>
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                  <button
                                    onClick={() => updateCartQty(item.id, -1)}
                                    style={{
                                      width: 24,
                                      height: 24,
                                      border: '1px solid #cbd5e1',
                                      background: '#fff',
                                      borderRadius: 4,
                                      cursor: 'pointer',
                                    }}
                                  >
                                    -
                                  </button>
                                  <span style={{ fontWeight: 'bold', minWidth: 16, textAlign: 'center' }}>
                                    {item.qty}
                                  </span>
                                  <button
                                    onClick={() => updateCartQty(item.id, 1)}
                                    style={{
                                      width: 24,
                                      height: 24,
                                      border: '1px solid #cbd5e1',
                                      background: '#fff',
                                      borderRadius: 4,
                                      cursor: 'pointer',
                                    }}
                                  >
                                    +
                                  </button>
                                  <button
                                    onClick={() => removeFromCart(item.id)}
                                    style={{
                                      border: 'none',
                                      background: 'transparent',
                                      color: '#ef4444',
                                      cursor: 'pointer',
                                      marginLeft: 4,
                                    }}
                                  >
                                    <DeleteOutlined />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Summary */}
                        <div
                          style={{
                            marginTop: 15,
                            background: '#ffffff',
                            borderRadius: 15,
                            padding: 15,
                            border: '1px solid #e2e8f0',
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ color: '#475569' }}>ยอดรวม</span>
                            <span style={{ fontWeight: 'bold', fontSize: 22, color: '#0f172a' }}>
                              ฿{totalAmount.toLocaleString('th-TH')}
                            </span>
                          </div>

                          {/* เงินรับ & เงินทอน */}
                          <div style={{ marginTop: 10 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                              <span style={{ fontSize: 13, color: '#64748b' }}>รับเงิน (บาท):</span>
                              {Number(cashReceived) > totalAmount && totalAmount > 0 && (
                                <span style={{ fontSize: 13, color: '#10b981', fontWeight: 'bold' }}>
                                  เงินทอน: ฿{(Number(cashReceived) - totalAmount).toLocaleString('th-TH')}
                                </span>
                              )}
                            </div>
                            <input
                              type="number"
                              placeholder={`ขั้นต่ำ ฿${totalAmount}`}
                              value={cashReceived}
                              onChange={(e) => setCashReceived(e.target.value)}
                              style={{
                                width: '100%',
                                height: 42,
                                borderRadius: 10,
                                border: '1px solid #cbd5f5',
                                padding: '0 10px',
                                fontSize: 16,
                                boxSizing: 'border-box',
                              }}
                            />
                          </div>
                        </div>

                        {/* Pay Button */}
                        <button
                          onClick={handleCheckout}
                          disabled={isCheckingOut || cart.length === 0}
                          style={{
                            width: '100%',
                            marginTop: 15,
                            height: 50,
                            background: cart.length === 0 ? '#94a3b8' : '#0f2a44',
                            borderRadius: 12,
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            color: '#ffffff',
                            fontWeight: 'bold',
                            fontSize: 16,
                            cursor: cart.length === 0 ? 'not-allowed' : 'pointer',
                            border: 'none',
                            transition: '0.2s',
                          }}
                        >
                          {isCheckingOut ? <Spin /> : '✓ ชำระเงิน (Checkout API)'}
                        </button>
                      </div>
              </div>

            </div>
              </div>
            )}

          
         
          
        

        </div>
      </div>
    </div>
  );
}
