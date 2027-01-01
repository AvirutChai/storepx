import { useEffect, useState } from "react";
import AutoComplete from "antd/es/auto-complete/AutoComplete";
import {
  ReloadOutlined,
  DeleteOutlined,
  CheckCircleOutlined,
  DisconnectOutlined,
} from "@ant-design/icons";
import { Select, message, Spin, Tooltip, Tag } from "antd";
import { SaleAPI, PaymentMethod } from "../../api/agent";
import { mockMembers } from "../member/memberData";
import { ProductImage } from "../product/ProductImage";
import {
  loadCatalog,
  mockCategories,
  mockProducts,
  type ProductCategory,
  type StoreProduct,
} from "../product/productData";
import { toDateKey, type SaleRecord } from "../history/historyData";
import "./Seller.css";

const ALL_CATEGORIES = 0;

interface SellerProps {
  /** เรียกหลังขายสำเร็จ จะส่งบิลมาด้วยเฉพาะโหมดจำลอง */
  onSold?: (mockSale?: Omit<SaleRecord, "id">) => void;
}

export const Seller = ({ onSold }: SellerProps) => {
  const [members] = useState(mockMembers);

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
  const [categories, setCategories] = useState<ProductCategory[]>(mockCategories);
  const [categoryId, setCategoryId] = useState(ALL_CATEGORIES);
  const [isLoadingProducts, setIsLoadingProducts] = useState(false);
  const [isBackendConnected, setIsBackendConnected] = useState<boolean | null>(null);

  // Cart & Checkout state
  const [cart, setCart] = useState<{ id: number; name: string; price: number; qty: number; maxStock: number }[]>([]);
  const [cashReceived, setCashReceived] = useState<number | string>("");
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  const showCatalog = (catalog: { products: StoreProduct[]; categories: ProductCategory[] }) => {
    setProducts(catalog.products);
    setCategories(catalog.categories);
    // หมวดที่เลือกไว้อาจไม่มีแล้ว
    setCategoryId((prev) => (catalog.categories.some(({ id }) => id === prev) ? prev : ALL_CATEGORIES));
  };

  // Function to load products from Backend API
  const loadProducts = async () => {
    setIsLoadingProducts(true);
    try {
      showCatalog(await loadCatalog());
      setIsBackendConnected(true);
    } catch (err) {
      console.warn("Backend API not reachable or error, using mock data:", err);
      // อยู่โหมดจำลองอยู่แล้ว ให้คงข้อมูลที่แก้ไขไว้
      if (isBackendConnected) {
        showCatalog({ products: mockProducts, categories: mockCategories });
      }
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
        onSold?.();
      } else {
        message.success(
          `[โหมดจำลอง] ชำระเงินสำเร็จ! เงินทอน: ฿${(numCash - totalAmount).toLocaleString("th-TH")}`
        );
        onSold?.({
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
        });
      }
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

  const visibleProducts = products.filter(
    (item) =>
      (categoryId === ALL_CATEGORIES || item.categoryId === categoryId) &&
      item.name.toLowerCase().includes(searchProduct.toLowerCase()),
  );
  const hasImages = products.some((item) => item.image);

  const [isSelected, setIsSelected] = useState(false);
 
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <div>
          <div>
            <div
              style={{
                paddingLeft: 40,
                display: "flex",
                alignItems: "center",
                gap: 15,
                paddingTop: 40,
              }}
            >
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
                  value={categoryId}
                  onChange={(value) => setCategoryId(value)}
                  style={{ width: "100%" }}
                >
                  {[{ id: ALL_CATEGORIES, name: "ทั้งหมด" }, ...categories].map((item) => (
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
                  <ReloadOutlined
                    spin={isLoadingProducts}
                    style={{ fontSize: 22 }}
                  />
                </div>
              </Tooltip>
            </div>

            <div className="seller__products">
              {isLoadingProducts ? (
                <div className="seller__message">
                  <Spin description="กำลังโหลดสินค้าจาก API..." />
                </div>
              ) : visibleProducts.length === 0 ? (
                <div className="seller__message">
                  {products.length === 0 ? "ยังไม่มีสินค้า" : "ไม่พบสินค้าที่ค้นหา"}
                </div>
              ) : (
                visibleProducts.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="seller__card"
                    title={item.name}
                    disabled={item.stock <= 0}
                    onClick={() => addToCart(item)}
                  >
                    {hasImages && (
                      <ProductImage key={item.image} src={item.image} className="seller__image" />
                    )}
                    <span className="seller__name">{item.name}</span>
                    <span className="seller__price">฿{item.price.toLocaleString("th-TH")}</span>
                    <span
                      className={
                        item.stock > 0 ? "seller__stock" : "seller__stock seller__stock--empty"
                      }
                    >
                      {item.stock > 0 ? `คงเหลือ ${item.stock}` : "สินค้าหมด"}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>

        <div
          style={{
            paddingTop: 40,
            paddingRight: 40,
            display: "flex",
          }}
        >
          <div
            style={{
              width: 360,
              background: "#f8fafc",
              borderRadius: 20,
              padding: 20,
              border: "1px solid #e5e7eb",
              boxShadow: "0 10px 25px rgba(0,0,0,0.08)",
            }}
          >
            {/* Header */}
            <div style={{ marginBottom: 15 }}>
              <p
                style={{
                  margin: 0,
                  fontSize: 20,
                  fontWeight: "bold",
                  color: "#0f172a",
                }}
              >
                รายการที่เลือก
              </p>
            </div>

            {/* Member */}
            <div style={{ marginBottom: 20 }}>
              <p style={{ marginBottom: 5, fontSize: 14, color: "#475569" }}>
                ชื่อผู้ซื้อสินค้า
              </p>

              <div style={{ display: "flex" }}>
                <div style={{ paddingRight: 10 }}>
                  <AutoComplete
                    style={{
                      width: 270,
                      height: 40,
                      border: "1px solid #b1cbfd",
                    }}
                    options={DtoUserName}
                    placeholder="- กรอกชื้อผู้ซื้อสินค้า -"
                    value={searchValue}
                    onChange={(value) => {
                      setSearchValue(value);
                      setIsSelected(false);
                    }}
                    onSelect={(value) => {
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
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  alignItems: "center",
                  color: "#94a3b8",
                  borderRadius: 15,
                  background: "#f1f5f9",
                }}
              >
                <div style={{ fontSize: 40 }}>🛒</div>
                <p style={{ marginTop: 10 }}>
                  คลิกเลือกสินค้าเพื่อเพิ่มลงตะกร้า
                </p>
              </div>
            ) : (
              <div
                style={{
                  maxHeight: 220,
                  overflowY: "auto",
                  borderRadius: 12,
                  background: "#ffffff",
                  border: "1px solid #e2e8f0",
                  padding: "10px 12px",
                }}
              >
                {cart.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "8px 0",
                      borderBottom: "1px solid #f1f5f9",
                    }}
                  >
                    <div style={{ flex: 1, marginRight: 10 }}>
                      <p
                        style={{
                          margin: 0,
                          fontWeight: 600,
                          fontSize: 14,
                          color: "#1e293b",
                        }}
                      >
                        {item.name}
                      </p>
                      <p style={{ margin: 0, fontSize: 12, color: "#64748b" }}>
                        ฿{item.price} x {item.qty} = ฿{item.price * item.qty}
                      </p>
                    </div>

                    <div
                      style={{ display: "flex", alignItems: "center", gap: 6 }}
                    >
                      <button
                        onClick={() => updateCartQty(item.id, -1)}
                        style={{
                          width: 24,
                          height: 24,
                          border: "1px solid #cbd5e1",
                          background: "#fff",
                          borderRadius: 4,
                          cursor: "pointer",
                        }}
                      >
                        -
                      </button>
                      <span
                        style={{
                          fontWeight: "bold",
                          minWidth: 16,
                          textAlign: "center",
                        }}
                      >
                        {item.qty}
                      </span>
                      <button
                        onClick={() => updateCartQty(item.id, 1)}
                        style={{
                          width: 24,
                          height: 24,
                          border: "1px solid #cbd5e1",
                          background: "#fff",
                          borderRadius: 4,
                          cursor: "pointer",
                        }}
                      >
                        +
                      </button>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        style={{
                          border: "none",
                          background: "transparent",
                          color: "#ef4444",
                          cursor: "pointer",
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
                background: "#ffffff",
                borderRadius: 15,
                padding: 15,
                border: "1px solid #e2e8f0",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span style={{ color: "#475569" }}>ยอดรวม</span>
                <span
                  style={{ fontWeight: "bold", fontSize: 22, color: "#0f172a" }}
                >
                  ฿{totalAmount.toLocaleString("th-TH")}
                </span>
              </div>

              {/* เงินรับ & เงินทอน */}
              <div style={{ marginTop: 10 }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: 4,
                  }}
                >
                  <span style={{ fontSize: 13, color: "#64748b" }}>
                    รับเงิน (บาท):
                  </span>
                  {Number(cashReceived) > totalAmount && totalAmount > 0 && (
                    <span
                      style={{
                        fontSize: 13,
                        color: "#10b981",
                        fontWeight: "bold",
                      }}
                    >
                      เงินทอน: ฿
                      {(Number(cashReceived) - totalAmount).toLocaleString(
                        "th-TH",
                      )}
                    </span>
                  )}
                </div>
                <input
                  type="number"
                  placeholder={`ขั้นต่ำ ฿${totalAmount}`}
                  value={cashReceived}
                  onChange={(e) => setCashReceived(e.target.value)}
                  style={{
                    width: "100%",
                    height: 42,
                    borderRadius: 10,
                    border: "1px solid #cbd5f5",
                    padding: "0 10px",
                    fontSize: 16,
                    boxSizing: "border-box",
                  }}
                />
              </div>
            </div>

            {/* Pay Button */}
            <button
              onClick={handleCheckout}
              disabled={isCheckingOut || cart.length === 0}
              style={{
                width: "100%",
                marginTop: 15,
                height: 50,
                background: cart.length === 0 ? "#94a3b8" : "#0f2a44",
                borderRadius: 12,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                color: "#ffffff",
                fontWeight: "bold",
                fontSize: 16,
                cursor: cart.length === 0 ? "not-allowed" : "pointer",
                border: "none",
                transition: "0.2s",
              }}
            >
              {isCheckingOut ? <Spin /> : "✓ ชำระเงิน (Checkout API)"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
