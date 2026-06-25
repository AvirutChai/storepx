import { Route, Routes } from 'react-router-dom'
import FirstPage from './page/FirstPage'
import Layout from './page/Layout'
import Login from './page/login_Regis/Login'
import Register from './page/login_Regis/Register'
import Seller from './page/seller/Seller'

export default function App() {
  return (
    <Routes>
        <Route path='/' element={<FirstPage/>}/>
        <Route path='/LoginPage' element={<Login/>}/>
        <Route path='/RegisterPage' element={<Register/>}/>
        <Route path='/LayoutPage' element={<Layout/>}/>
        <Route path='/SellerPage' element={<Seller/>}/>
    </Routes>
  )
}
