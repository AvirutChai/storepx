import { useState } from "react";
import { Form, Input, Modal, message } from "antd";
import { AuthAPI, authErrorText, type Credentials } from "../../api/agent";

interface AddUserDialogProps {
  onAdded: () => void;
  onClose: () => void;
}

export default function AddUserDialog({ onAdded, onClose }: AddUserDialogProps) {
  const [form] = Form.useForm<Credentials>();
  const [isSaving, setIsSaving] = useState(false);

  const addUser = async (values: Credentials) => {
    setIsSaving(true);
    try {
      await AuthAPI.register(values);
      message.success(`เพิ่มผู้ใช้ ${values.username.trim()} แล้ว`);
      onAdded();
      onClose();
    } catch (err) {
      message.error(authErrorText(err));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal
      title="เพิ่มผู้ใช้"
      open
      okText="ยืนยัน"
      cancelText="ยกเลิก"
      confirmLoading={isSaving}
      onOk={form.submit}
      onCancel={onClose}
    >
      <Form form={form} name="add-user" layout="vertical" onFinish={addUser}>
        <Form.Item
          name="username"
          label="ชื่อผู้ใช้"
          rules={[{ required: true, whitespace: true, message: "กรุณากรอกชื่อผู้ใช้" }]}
        >
          <Input autoComplete="off" maxLength={50} />
        </Form.Item>
        <Form.Item
          name="password"
          label="รหัสผ่าน"
          rules={[
            { required: true, message: "กรุณากรอกรหัสผ่าน" },
            { min: 8, message: "รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร" },
          ]}
        >
          <Input.Password autoComplete="new-password" />
        </Form.Item>
      </Form>
    </Modal>
  );
}
