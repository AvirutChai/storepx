import { Form, Input, InputNumber, Modal, Select } from "antd";
import { PRODUCT_CATEGORIES, type StoreProduct } from "./productData";

export interface ProductFormValues {
  category?: string;
  name: string;
  cost: number;
  price: number;
  stock: number;
}

export interface StockFormValues {
  qty: number;
  cost: number;
}

interface DialogProps<Values> {
  isSaving: boolean;
  onSubmit: (values: Values) => void;
  onClose: () => void;
}

const required = { required: true, message: "กรุณากรอกข้อมูล" };
const moneyRules = [required, { type: "number" as const, min: 0, message: "ต้องไม่ติดลบ" }];

interface ProductDialogProps extends DialogProps<ProductFormValues> {
  /** ไม่ส่งมา = เพิ่มสินค้าใหม่ */
  product?: StoreProduct;
  isOnline: boolean;
}

export function ProductDialog({ product, isOnline, isSaving, onSubmit, onClose }: ProductDialogProps) {
  const [form] = Form.useForm<ProductFormValues>();

  return (
    <Modal
      title={product ? "แก้ไขข้อมูลสินค้า" : "เพิ่มข้อมูลสินค้า"}
      open
      okText="ยืนยัน"
      cancelText="ยกเลิก"
      confirmLoading={isSaving}
      onOk={form.submit}
      onCancel={onClose}
    >
      <Form form={form} layout="vertical" initialValues={product} onFinish={onSubmit}>
        <div className="products__form">
          {/* Backend ยังไม่เก็บหมวด และแก้ต้นทุนได้ผ่านการรับสินค้าเข้าเท่านั้น */}
          {!isOnline && (
            <Form.Item name="category" label="หมวดสินค้า" rules={[required]}>
              <Select
                placeholder="เลือกหมวด"
                options={PRODUCT_CATEGORIES.map((value) => ({ value, label: value }))}
              />
            </Form.Item>
          )}
          <Form.Item name="name" label="ชื่อสินค้า" rules={[{ ...required, whitespace: true }]}>
            <Input />
          </Form.Item>
          {!(isOnline && product) && (
            <Form.Item name="cost" label="ราคาต้นทุน (ต่อชิ้น)" rules={moneyRules}>
              <InputNumber precision={2} style={{ width: "100%" }} />
            </Form.Item>
          )}
          <Form.Item name="price" label="ราคาขาย (ต่อชิ้น)" rules={moneyRules}>
            <InputNumber precision={2} style={{ width: "100%" }} />
          </Form.Item>
          {!product && (
            <Form.Item name="stock" label="จำนวนสินค้า" rules={moneyRules}>
              <InputNumber precision={0} style={{ width: "100%" }} />
            </Form.Item>
          )}
        </div>
      </Form>
    </Modal>
  );
}

interface StockDialogProps extends DialogProps<StockFormValues> {
  product: StoreProduct;
  direction: "in" | "out";
}

export function StockDialog({ product, direction, isSaving, onSubmit, onClose }: StockDialogProps) {
  const [form] = Form.useForm<StockFormValues>();
  const maxQty = direction === "out" ? product.stock : undefined;

  return (
    <Modal
      title={direction === "out" ? "ลดสต็อก" : "เพิ่มสต็อก"}
      open
      okText="ยืนยัน"
      cancelText="ยกเลิก"
      confirmLoading={isSaving}
      onOk={form.submit}
      onCancel={onClose}
    >
      <p style={{ marginBottom: 16 }}>
        {product.name} (คงเหลือ {product.stock} ชิ้น)
      </p>
      <Form form={form} layout="vertical" initialValues={{ cost: product.cost }} onFinish={onSubmit}>
        <Form.Item
          name="qty"
          label="จำนวน (ชิ้น)"
          rules={[
            required,
            { type: "number", min: 1, message: "ต้องมีอย่างน้อย 1 ชิ้น" },
            { type: "number", max: maxQty, message: "เกินจำนวนคงเหลือ" },
          ]}
        >
          <InputNumber precision={0} style={{ width: "100%" }} />
        </Form.Item>
        {direction === "in" && (
          <Form.Item name="cost" label="ราคาต้นทุน (ต่อชิ้น)" rules={moneyRules}>
            <InputNumber precision={2} style={{ width: "100%" }} />
          </Form.Item>
        )}
      </Form>
    </Modal>
  );
}
