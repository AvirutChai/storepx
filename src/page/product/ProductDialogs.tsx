import { useState } from "react";
import { Form, Input, InputNumber, Modal, Select, Upload, message, type UploadFile } from "antd";
import type { ProductCategory, StoreProduct } from "./productData";

export interface ProductFormValues {
  categoryId: number;
  name: string;
  cost: number;
  price: number;
  stock: number;
  image?: File;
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

// ต้องตรงกับที่ Backend รองรับ
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const imageError = (file: File) => {
  if (!IMAGE_TYPES.includes(file.type)) return "รองรับเฉพาะรูป JPG, PNG และ WEBP";
  if (file.size > MAX_IMAGE_SIZE) return "รูปภาพต้องมีขนาดไม่เกิน 5 MB";
};

interface ProductDialogProps extends DialogProps<ProductFormValues> {
  /** ไม่ส่งมา = เพิ่มสินค้าใหม่ */
  product?: StoreProduct;
  categories: ProductCategory[];
  isOnline: boolean;
}

export function ProductDialog({
  product,
  categories,
  isOnline,
  isSaving,
  onSubmit,
  onClose,
}: ProductDialogProps) {
  const [form] = Form.useForm<ProductFormValues>();
  const [images, setImages] = useState<UploadFile[]>([]);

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
      <Form
        form={form}
        layout="vertical"
        initialValues={product}
        onFinish={(values) => onSubmit({ ...values, image: images[0]?.originFileObj })}
      >
        <div className="products__form">
          <Form.Item name="categoryId" label="หมวดสินค้า" rules={[required]}>
            <Select
              placeholder="เลือกหมวด"
              notFoundContent="ยังไม่มีหมวดสินค้า"
              options={categories.map(({ id, name }) => ({ value: id, label: name }))}
            />
          </Form.Item>
          <Form.Item name="name" label="ชื่อสินค้า" rules={[{ ...required, whitespace: true }]}>
            <Input />
          </Form.Item>
          {/* Backend แก้ต้นทุนได้ผ่านการรับสินค้าเข้าเท่านั้น */}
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
          {/* Backend รับรูปได้เฉพาะตอนเพิ่มสินค้า */}
          {!product && (
            <Form.Item label="รูปสินค้า (ไม่บังคับ)" extra="JPG, PNG, WEBP ไม่เกิน 5 MB">
              <Upload
                accept={IMAGE_TYPES.join(",")}
                listType="picture-card"
                maxCount={1}
                fileList={images}
                showUploadList={{ showPreviewIcon: false }}
                beforeUpload={(file) => {
                  const error = imageError(file);
                  if (error) message.error(error);
                  return error ? Upload.LIST_IGNORE : false;
                }}
                onChange={({ fileList }) => setImages(fileList)}
              >
                {images.length === 0 && "+ เลือกรูป"}
              </Upload>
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
