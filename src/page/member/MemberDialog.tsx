import { Form, Input, InputNumber, Modal } from "antd";
import type { StoreMember } from "./memberData";

export type MemberFormValues = Omit<StoreMember, "id">;

interface MemberDialogProps {
  /** ไม่ส่งมา = เพิ่มสมาชิกใหม่ */
  member?: StoreMember;
  onSubmit: (values: MemberFormValues) => void;
  onClose: () => void;
}

const requiredText = { required: true, whitespace: true, message: "กรุณากรอกข้อมูล" };

export default function MemberDialog({ member, onSubmit, onClose }: MemberDialogProps) {
  const [form] = Form.useForm<MemberFormValues>();

  return (
    <Modal
      title={member ? "แก้ไขข้อมูลสมาชิก" : "เพิ่มสมาชิก"}
      open
      okText="ยืนยัน"
      cancelText="ยกเลิก"
      onOk={form.submit}
      onCancel={onClose}
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={member}
        onFinish={(values) =>
          onSubmit({ ...values, name: values.name.trim(), unit: values.unit.trim() })
        }
      >
        <Form.Item name="name" label="ยศ ชื่อ - สกุล" rules={[requiredText]}>
          <Input />
        </Form.Item>
        <Form.Item name="unit" label="หน่วย" rules={[requiredText]}>
          <Input />
        </Form.Item>
        <Form.Item
          name="creditLimit"
          label="วงเงินเครดิต (บาท)"
          rules={[
            { required: true, message: "กรุณากรอกข้อมูล" },
            { type: "number", min: 0, message: "ต้องไม่ติดลบ" },
          ]}
        >
          <InputNumber precision={2} style={{ width: "100%" }} />
        </Form.Item>
      </Form>
    </Modal>
  );
}
