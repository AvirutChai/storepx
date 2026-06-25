import React from 'react';

const pageTitles: Record<string, string> = {
  pos: '🛒 ขายสินค้า (POS)',
  history: '📋 ประวัติการขาย',
  products: '📦 จัดการสินค้า',
  stock: '🔄 รับ/เบิกสินค้า',
  members: '👥 สมาชิก',
  statements: '📅 ตัดยอดรายเดือน',
  overdue: '💵 ค้างชำระ',
  dashboard: '📊 Dashboard',
  profit: '📈 กำไร/ขาดทุน',
  topsales: '🏆 สินค้าขายดี',
};

interface HeaderProps {
  currentPage: string;
}

const Header: React.FC<HeaderProps> = ({ currentPage }) => {
  const now = new Date();
  const timeStr = now.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });

  return (
    <header className="top-header">
      <div className="header-title">{pageTitles[currentPage] || 'PX Store'}</div>
      <div className="header-right">
        <span className="header-date">{timeStr}</span>
      </div>
    </header>
  );
};

export default Header;