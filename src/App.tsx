import { Route, Routes } from 'react-router-dom'
import RequireLogin from './component/common/RequireLogin'
import FirstPage from './page/FirstPage'
import Layout from './page/Layout'
import Login from './page/login_Regis/Login'
import Register from './page/login_Regis/Register'
import Overview from './page/overview/OverView'
import { Seller } from './page/seller/Seller'

export default function App() {
  return (
    <Routes>
        <Route path='/' element={<FirstPage/>}/>
        <Route path='/LoginPage' element={<Login/>}/>
        <Route path='/RegisterPage' element={<Register/>}/>
        <Route path='/LayoutPage' element={<Layout/>}/>
        <Route path='/SellerPage' element={<RequireLogin><Seller/></RequireLogin>}/>
        <Route path='/OverViewPage' element={<RequireLogin><Overview/></RequireLogin>}/>
    </Routes>
  )
}
