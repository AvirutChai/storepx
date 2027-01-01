import { useNavigate } from "react-router-dom";
import { clearToken } from "../../api/auth";

const menuItems = [
  { name: "ภาพรวม", icon: "⭐" },
  { name: "ขายสินค้า", icon: "🛒" },
  { name: "สินค้า", icon: "📦" },
  // { name: "สมาชิก", icon: "👥" },
  // { name: "ค้างชำระ", icon: "💳" },
  // { name: "ประวัติ", icon: "📄" },
  { name: "รายงาน", icon: "📈" },
  { name: "ผู้ใช้", icon: "👤" },
];



export default function Menubar({ active, setActive, overdueCount = 0 }: any) {
  const navigate = useNavigate();

  const handleLogout = () => {
    clearToken();
    navigate("/LoginPage");
  };

  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      <div className="sidebar" style={{ flex: 1 }}>
        <div className="logo">
          <div className="logo-icon">⭐</div>
          <div>
            <h2>PX</h2>
            <p>ระบบจัดการร้านค้า</p>
          </div>
        </div>
        {/* Menu */}
        <div className="menu">
          {menuItems.map((item) => (
            <div
              key={item.name}
              className={`menu-item ${active === item.name ? "active" : ""}`}
              onClick={() => setActive(item.name)}
            >
              <span className="icon">{item.icon}</span>
              <span>{item.name}</span>
              {item.name === "ค้างชำระ" && overdueCount > 0 && (
                <span className="badge">{overdueCount}</span>
              )}
            </div>
          ))}
        </div>
        <div className="menu-item" role="button" tabIndex={0} onClick={handleLogout}>
          <span className="icon">🚪</span>
          <span>ออกจากระบบ</span>
        </div>
        {/* Footer */}
        <div className="footer">
          ระบบ PX v1.0
        </div>
      </div>



    </div>
  );
}