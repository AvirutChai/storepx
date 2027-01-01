import { useState } from "react";
import "./Products.css";

interface ProductImageProps {
  src?: string;
  className: string;
}

/** ไม่มีรูปหรือโหลดรูปไม่ได้ ให้แสดงไอคอนแทน */
export function ProductImage({ src, className }: ProductImageProps) {
  const [isBroken, setIsBroken] = useState(false);

  if (!src || isBroken) {
    return (
      <span className={`product-image ${className}`} aria-hidden="true">
        📦
      </span>
    );
  }
  return (
    <img
      className={`product-image ${className}`}
      src={src}
      alt=""
      loading="lazy"
      onError={() => setIsBroken(true)}
    />
  );
}
