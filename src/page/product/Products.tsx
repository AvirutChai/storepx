import { useState, type Dispatch, type SetStateAction } from "react";
import { Input, Tooltip, message } from "antd";
import { ProductAPI, ReStockAPI } from "../../api/agent";
import {
  ProductDialog,
  StockDialog,
  type ProductFormValues,
  type StockFormValues,
} from "./ProductDialogs";
import type { StoreProduct } from "./productData";
import "./Products.css";

interface ProductsProps {
  products: StoreProduct[];
  setProducts: Dispatch<SetStateAction<StoreProduct[]>>;
  /** null = กำลังตรวจสอบการเชื่อมต่อ */
  isBackendConnected: boolean | null;
  onReload: () => Promise<void>;
}

type Dialog =
  | { type: "add" }
  | { type: "edit"; product: StoreProduct }
  | { type: "stockIn"; product: StoreProduct }
  | { type: "stockOut"; product: StoreProduct };

const baht = (value: number) =>
  `฿${value.toLocaleString("th-TH", { maximumFractionDigits: 2 })}`;

const errorText = (err: unknown) => (err instanceof Error ? err.message : "กรุณาลองใหม่อีกครั้ง");

export default function Products({
  products,
  setProducts,
  isBackendConnected,
  onReload,
}: ProductsProps) {
  const [search, setSearch] = useState("");
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const isConnecting = isBackendConnected === null;
  const isOnline = isBackendConnected === true;

  const keyword = search.trim().toLowerCase();
  const visibleProducts = products.filter((product) =>
    product.name.toLowerCase().includes(keyword)
  );

  const closeDialog = () => {
    if (!isSaving) setDialog(null);
  };

  const updateLocal = (id: number, changes: Partial<StoreProduct>) =>
    setProducts((prev) =>
      prev.map((product) => (product.id === id ? { ...product, ...changes } : product))
    );

  const addProduct = async (values: ProductFormValues) => {
    if (!isOnline) {
      setProducts((prev) => [
        ...prev,
        { ...values, id: Math.max(0, ...prev.map((product) => product.id)) + 1 },
      ]);
      message.success(`เพิ่ม ${values.name} แล้ว`);
      return;
    }

    const created = await ProductAPI.create({ name: values.name, sellPrice: values.price });
    try {
      // Backend เก็บต้นทุนและสต็อกผ่านการรับสินค้าเข้าเท่านั้น
      if (values.stock > 0) {
        await ReStockAPI.create({
          productId: created.id,
          packCost: values.cost,
          unitsPerPack: 1,
          packs: values.stock,
        });
      }
      message.success(`เพิ่ม ${values.name} แล้ว`);
    } catch (err) {
      message.warning(`เพิ่ม ${values.name} แล้ว แต่บันทึกสต็อกไม่สำเร็จ: ${errorText(err)}`);
    }
    await onReload();
  };

  const editProduct = async (product: StoreProduct, values: ProductFormValues) => {
    if (isOnline) {
      await ProductAPI.update(product.id, { name: values.name, sellPrice: values.price });
      await onReload();
    } else {
      updateLocal(product.id, {
        category: values.category,
        name: values.name,
        cost: values.cost,
        price: values.price,
      });
    }
    message.success(`แก้ไข ${values.name} แล้ว`);
  };

  const stockIn = async (product: StoreProduct, { qty, cost }: StockFormValues) => {
    if (isOnline) {
      await ReStockAPI.create({ productId: product.id, packCost: cost, unitsPerPack: 1, packs: qty });
      await onReload();
    } else {
      const stock = product.stock + qty;
      updateLocal(product.id, {
        stock,
        cost: (product.cost * product.stock + cost * qty) / stock,
      });
    }
    message.success(`เพิ่มสต็อก ${product.name} ${qty} ชิ้นแล้ว`);
  };

  const stockOut = (product: StoreProduct, { qty }: StockFormValues) => {
    updateLocal(product.id, { stock: product.stock - qty });
    message.success(`ลดสต็อก ${product.name} ${qty} ชิ้นแล้ว`);
  };

  const save = async (action: () => Promise<void> | void) => {
    setIsSaving(true);
    try {
      await action();
      setDialog(null);
    } catch (err) {
      message.error(`บันทึกไม่สำเร็จ: ${errorText(err)}`);
    } finally {
      setIsSaving(false);
    }
  };

  const submitProduct = (values: ProductFormValues) => {
    const trimmed = { ...values, name: values.name.trim() };
    save(() =>
      dialog?.type === "edit" ? editProduct(dialog.product, trimmed) : addProduct(trimmed)
    );
  };

  const submitStock = (values: StockFormValues) => {
    if (dialog?.type === "stockIn") save(() => stockIn(dialog.product, values));
    if (dialog?.type === "stockOut") save(() => stockOut(dialog.product, values));
  };

  return (
    <div className="products">
      <div className="products__heading">
        <h1>จัดการสินค้า ({products.length} รายการ)</h1>
        <button
          type="button"
          className="products__add"
          disabled={isConnecting}
          onClick={() => setDialog({ type: "add" })}
        >
          + เพิ่มสินค้า
        </button>
      </div>

      <div className="products__box products__search">
        <Input
          size="large"
          allowClear
          prefix="🔍"
          placeholder="ค้นหาสินค้า..."
          aria-label="ค้นหาสินค้า"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="products__box products__table-box">
        <table>
          <thead>
            <tr>
              <th>สินค้า</th>
              <th>หมวด</th>
              <th>ราคาทุน</th>
              <th>ราคาขาย</th>
              <th>กำไร/ชิ้น</th>
              <th>สต็อก</th>
              <th>จัดการ</th>
            </tr>
          </thead>
          <tbody>
            {visibleProducts.map((product) => {
              const profit = product.price - product.cost;
              const margin = product.price > 0 ? Math.round((profit / product.price) * 100) : 0;
              return (
                <tr key={product.id}>
                  <td className="products__strong">{product.name}</td>
                  <td>
                    {product.category ? (
                      <span className="products__category">{product.category}</span>
                    ) : (
                      "-"
                    )}
                  </td>
                  <td>{baht(product.cost)}</td>
                  <td className="products__strong">{baht(product.price)}</td>
                  <td className={profit < 0 ? "products__loss" : "products__profit"}>
                    {baht(profit)} ({margin}%)
                  </td>
                  <td>
                    <span
                      className={
                        product.stock > 0
                          ? "products__stock"
                          : "products__stock products__stock--empty"
                      }
                    >
                      {product.stock}
                    </span>
                  </td>
                  <td>
                    <div className="products__actions">
                      <button
                        type="button"
                        className="products__in"
                        aria-label={`เพิ่มสต็อก ${product.name}`}
                        disabled={isConnecting}
                        onClick={() => setDialog({ type: "stockIn", product })}
                      >
                        +
                      </button>
                      <Tooltip title={isOnline ? "Backend ยังไม่มี API ลดสต็อก" : undefined}>
                        <button
                          type="button"
                          className="products__out"
                          aria-label={`ลดสต็อก ${product.name}`}
                          disabled={isConnecting || isOnline || product.stock <= 0}
                          onClick={() => setDialog({ type: "stockOut", product })}
                        >
                          −
                        </button>
                      </Tooltip>
                      <button
                        type="button"
                        className="products__edit"
                        aria-label={`แก้ไข ${product.name}`}
                        disabled={isConnecting}
                        onClick={() => setDialog({ type: "edit", product })}
                      >
                        แก้ไข
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {visibleProducts.length === 0 && (
              <tr>
                <td colSpan={7} className="products__empty">
                  {keyword ? "ไม่พบสินค้าที่ค้นหา" : "ยังไม่มีสินค้า"}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {(dialog?.type === "add" || dialog?.type === "edit") && (
        <ProductDialog
          product={dialog.type === "edit" ? dialog.product : undefined}
          isOnline={isOnline}
          isSaving={isSaving}
          onSubmit={submitProduct}
          onClose={closeDialog}
        />
      )}

      {(dialog?.type === "stockIn" || dialog?.type === "stockOut") && (
        <StockDialog
          product={dialog.product}
          direction={dialog.type === "stockIn" ? "in" : "out"}
          isSaving={isSaving}
          onSubmit={submitStock}
          onClose={closeDialog}
        />
      )}
    </div>
  );
}
