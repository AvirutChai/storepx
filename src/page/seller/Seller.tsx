import React, { useState } from 'react'
import Menubar from '../../component/common/Menubar'
import type { AutoCompleteProps } from 'antd/es/auto-complete/AutoComplete';
import AutoComplete from 'antd/es/auto-complete/AutoComplete';
import { ReloadOutlined } from '@ant-design/icons';

export default function Seller() {

  const [DateTimeNow] = useState(new Date().toLocaleString("th-TH", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }));

  const [active, setActive] = useState("ภาพรวม");

  const DtoUserName = [
    { value: "นายสมชาย ใจดี" },
    { value: "นางสาวสมหญิง สวยงาม" },
    { value: "นายสมปอง มีน้ำใจ" },
    { value: "นางสาวสมฤดี ร่าเริง" },
    { value: "นายสมบูรณ์ แข็งแรง" },
  ]

  const DtoProductName = [
    { value: "สินค้า A" },
    { value: "สินค้า B" },
    { value: "สินค้า C" },
    { value: "สินค้า D" },
    { value: "สินค้า E" },
  ]

  const [searchValue, setSearchValue] = useState("");
  const [searchProduct, setSearchProduct] = useState("");

  const handleResetSearch = () => {
    setSearchValue("");
  }

    const handleResetSearchProduct = () => {
    setSearchProduct("");
  }

  return (
    <div>
      <div style={{ display: 'flex', height: '100vh',backgroundColor:'#f9fcfd'}}>
        <div>

          <Menubar active={active} setActive={setActive} />

        </div>
        <div style={{ flex: 7, backgroundColor: '#000', width: '100%', height: '12vh' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: '100%', marginLeft: 20, marginRight: 20 }}>
            <p style={{ fontSize: 16, color: '#fff' }}>{active}</p>
            <p style={{ fontSize: 16, color: '#fff' }}>{DateTimeNow}</p>
          </div>

          <div style={{ padding: 40, display: 'flex' }}>
            <span style={{ fontSize: 22, fontWeight: 'bolder',marginRight:15}}>ชื่อผู้ซื้อสินค้า</span>

           <div style={{display:'flex',justifyContent:'center',alignItems:'center',marginTop:-15,marginRight:20,width:320,height:60,backgroundColor:'#ffffff',borderRadius:15,border:'1px solid #c2c2c2',boxShadow: '0 4px 10px rgba(0,0,0,0.2)'}}>
              <AutoComplete
                style={{ width: 300, height: 40}}
                options={DtoUserName}
                placeholder="กรอกชื้อผู้ซื้อสินค้า"
                value={searchValue}
                onChange={(value) => setSearchValue(value)}
                // disabled={searchValue !== ""}
                showSearch={{
                  filterOption: (inputValue, option) =>
                    option!.value.toUpperCase().includes(inputValue.toUpperCase())
                }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', width: 50, height: 50,marginTop:-10, backgroundColor: '#ffffff', borderRadius: 5, cursor: 'pointer', border: '1px solid #c2c2c2' }}
              onClick={handleResetSearch}
            >
              <ReloadOutlined style={{fontSize:25}}/>
            </div>

          </div>

             <div style={{paddingLeft:40,display:'flex'}}>
                <p style={{fontSize:23,fontWeight:'bold',textDecoration:'underline'}}>รายการสินค้า</p>
              </div>



             <div style={{display:'flex'}}>
              <div style={{display:'flex',justifyContent:'center',alignItems:'center',width:400,height:80,backgroundColor:'#ffffff',marginLeft:40,marginTop:20,marginRight:20,borderRadius:20,border:'1px solid #c2c2c2',boxShadow: '0 4px 10px rgba(0,0,0,0.2)'}}>
              <AutoComplete
                style={{ width: 350, height: 40,fontSize:18}}
                options={DtoProductName}
                placeholder="กรอกชื้อซื้อสินค้า"
                value={searchProduct}
                onChange={(value) => setSearchProduct(value)}
                // disabled={searchProduct !== ""}
                showSearch={{
                  filterOption: (inputValue, option) =>
                    option!.value.toUpperCase().includes(inputValue.toUpperCase())
                }}
              />
              
              </div>

               <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', width: 50, height: 50,marginTop:35, backgroundColor: '#ffffff', borderRadius: 5, cursor: 'pointer', border: '1px solid #c2c2c2' }}
              onClick={handleResetSearchProduct}
            >
              <ReloadOutlined style={{fontSize:25}}/>
            </div>
             </div>




        </div>

      </div>

    </div>
  )
}
