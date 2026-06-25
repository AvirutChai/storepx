import { LockOutlined, UserOutlined } from '@ant-design/icons';
import { Button, Checkbox, Flex, Form, Input } from 'antd'
import { useNavigate } from 'react-router-dom';

export default function Login() {

    const navigate = useNavigate();

    const handleRegisterPage = () => {
        navigate('/RegisterPage');
    }

    const handleSellerPage = () => {
        navigate('/SellerPage');
    }

    const onFinish = (values: any) => {
        console.log('Finish:', values);
    };


    return (
        <div className="login-page_container">
            <Form
                name="login"
                initialValues={{ remember: true }}
                style={{ maxWidth: 360, border: '2px solid #3524f5', padding: 30, borderRadius: 20 }}
                onFinish={onFinish}
            >
                <div style={{display:'flex',justifyContent:'center',marginBottom:20}}>
                    <span style={{ fontSize: '20px', fontWeight: 'bold' }}>เข้าสู่ระบบ</span>
                </div>

                <Form.Item
                    name="username"
                    rules={[{ required: true, message: 'กรุณากรอกชื่อผู้ใช้' }]}
                    style={{width:300,marginBottom:35}}
                >
                    <Input prefix={<UserOutlined />} placeholder="ชื่อผู้ใช้" />
                </Form.Item>
                <Form.Item
                    name="password"
                    rules={[{ required: true, message: 'กรุณากรอกรหัสผ่าน' }]}
                    style={{width:300,marginBottom:35}}
                >
                    <Input prefix={<LockOutlined />} type="password" placeholder="รหัสผ่าน" />
                </Form.Item>
                {/* <Form.Item>
                    <Flex justify="space-between" align="center">
                        <Form.Item name="remember" valuePropName="checked" noStyle>
                            <Checkbox>Remember me</Checkbox>
                        </Form.Item>
                        <a href="">Forgot password</a>
                    </Flex>
                </Form.Item> */}

                <Form.Item style={{marginTop:30}}>
                    <Button onClick={handleSellerPage} block type="primary" htmlType="submit" style={{marginBottom:10}}>
                        เข้าสู่ระบบ
                    </Button>
                     ยังไม่มีบัญชีใช่ไหม<a onClick={handleRegisterPage} style={{marginLeft:5}}>สมัครสมาชิก!!</a>
                </Form.Item>
            </Form>
        </div>

    )
}
