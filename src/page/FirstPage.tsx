import Button from 'antd/es/button';
import logo15 from '../assets/LogoM15.png'; 
import { useNavigate } from 'react-router-dom';

function FirstPage() {

    const navigate = useNavigate();

    // const handleButtonClick = () => {
    //     navigate('/LayoutPage');
    // }

    const handleLoginPage = () => {
        navigate('/LoginPage');
    }
    

    return (
        <main className="home-page__container">
            <header className="home-page">
                <div className='home-page__logo-container'>
                    <img src={logo15} className="home-page__logo" alt="logo" />
                </div>
            </header>
            <div className='home-page__title-wrapper'>
                <h1 className='home-page__title'>MY POST EXCHANGE</h1>
            </div>
            <div className='home-page__subtitle-wrapper'>
                <p className='home-page__subtitle'>ระบบจัดการร้านขายของ - หน่วยรบสนับสนุน</p>
            </div>
            <div>
                 <Button style={{height:50,fontSize:18,marginTop:23}} onClick={handleLoginPage}>
                    เริ่มต้นการใช้งาน
                 </Button>
            </div>
        </main>
    );
}

export default FirstPage;