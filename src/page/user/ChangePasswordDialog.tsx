import { useState } from "react";
import { Form, Input, Modal, message } from "antd";
import { AuthAPI, authErrorText, type ChangePasswordDto } from "../../api/agent";

export default function ChangePasswordDialog({ onClose }: { onClose: () => void }) {
  const [form] = Form.useForm<ChangePasswordDto & { confirm: string }>();
  const [isSaving, setIsSaving] = useState(false);

  const changePassword = async ({ currentPassword, newPassword }: ChangePasswordDto) => {
    setIsSaving(true);
    try {
      await AuthAPI.changePassword({ currentPassword, newPassword });
      message.success("เปลี่ยนรหัสผ่านแล้ว");
      onClose();
    } catch (err) {
      message.error(authErrorText(err));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal
      title="เปลี่ยนรหัสผ่าน"
      open
      okText="ยืนยัน"
      cancelText="ยกเลิก"
      confirmLoading={isSaving}
      onOk={form.submit}
      onCancel={onClose}
    >
      <Form form={form} name="change-password" layout="vertical" onFinish={changePassword}>
        <Form.Item
          name="currentPassword"
          label="รหัสผ่านปัจจุบัน"
          rules={[{ required: true, message: "กรุณากรอกรหัสผ่านปัจจุบัน" }]}
        >
          <Input.Password autoComplete="current-password" />
        </Form.Item>
        <Form.Item
          name="newPassword"
          label="รหัสผ่านใหม่"
          rules={[
            { required: true, message: "กรุณากรอกรหัสผ่านใหม่" },
            { min: 8, message: "รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร" },
          ]}
        >
          <Input.Password autoComplete="new-password" />
        </Form.Item>
        <Form.Item
          name="confirm"
          label="ยืนยันรหัสผ่านใหม่"
          dependencies={["newPassword"]}
          rules={[
            { required: true, message: "กรุณากรอกรหัสผ่านใหม่อีกครั้ง" },
            ({ getFieldValue }) => ({
              validator: (_, value) =>
                !value || value === getFieldValue("newPassword")
                  ? Promise.resolve()
                  : Promise.reject(new Error("รหัสผ่านใหม่ไม่ตรงกัน")),
            }),
          ]}
        >
          <Input.Password autoComplete="new-password" />
        </Form.Item>
      </Form>
    </Modal>
  );
}
