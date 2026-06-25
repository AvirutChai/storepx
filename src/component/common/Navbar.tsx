import React, { useEffect, useState } from "react";
import { ImFacebook2 } from "react-icons/im";
import { ImInstagram } from "react-icons/im";
import { IoCallSharp } from "react-icons/io5";

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 80);
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
<header className={`navbar ${isScrolled ? "navbar--scrolled" : ""}`}>
  <div className="topbar">
    <div className="container">

      <div className="topbar__info">
        
        <span className="contact-item">
    <IoCallSharp size={19} className="topbar_info_icon" />
    กองบัญชาการ: 099-999-9999
</span>

        <div className="topbar_info_right">
        <span className="topbar_info_hover">
          <ImFacebook2 size={19} />
        </span>
        <span className="topbar_info_hover" >
          <ImInstagram  size={19} />
        </span>
        </div>
      </div>

    </div>
  </div>

  <div className="mainbar">
    <div className="container">
      <h2 className="logo">มณฑลทหารบกที่ ๑๕</h2>
      <nav className="nav-menu">
        <a href="/" className="nav-link">หน้าหลัก</a>
        <a href="/" className="nav-link">เกี่ยวกับหน่วย</a>
        <a href="/" className="nav-link">ภารกิจ</a>
        <a href="/" className="nav-link">ติดต่อสอบถาม</a>
      </nav>
    </div>
  </div>
</header>
  );
}