import { LockOutlined, UserOutlined } from '@ant-design/icons';
import { Button, Form, Input, message } from 'antd'
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthAPI, authErrorText, type Credentials } from '../../api/agent';

export default function Login() {

    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);
    const [canRegister, setCanRegister] = useState(false);

    useEffect(() => {
        AuthAPI.canRegister().then(setCanRegister).catch(() => setCanRegister(false));
    }, []);

    const handleRegisterPage = () => {
        navigate('/RegisterPage');
    }

    const onFinish = async (values: Credentials) => {
        setIsLoading(true);
        try {
            await AuthAPI.login(values);
            navigate('/OverViewPage');
        } catch (err) {
            message.error(authErrorText(err));
        } finally {
            setIsLoading(false);
        }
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
                    <Button loading={isLoading} block type="primary" htmlType="submit" style={{marginBottom:10}}>
                        เข้าสู่ระบบ
                    </Button>
                    {canRegister && (
                        <>ยังไม่มีบัญชีใช่ไหม<a onClick={handleRegisterPage} style={{marginLeft:5}}>สมัครสมาชิก!!</a></>
                    )}
                </Form.Item>
            </Form>
        </div>

    )
}
