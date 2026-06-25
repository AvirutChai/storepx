import { useState } from "react";

export default function ProductForm({ onAdd }: any) {
  const [name, setName] = useState("");
  const [price, setPrice] = useState(0);
  const [cost, setCost] = useState(0);

  const handleSubmit = (e: any) => {
    e.preventDefault();
    onAdd({ name, price, cost, stock: 0 });
  };

  return (
    <form onSubmit={handleSubmit} className="card">
      <input placeholder="ชื่อสินค้า" onChange={(e) => setName(e.target.value)} />
      <input type="number" placeholder="ราคาขาย" onChange={(e) => setPrice(+e.target.value)} />
      <input type="number" placeholder="ต้นทุน" onChange={(e) => setCost(+e.target.value)} />
      <button>เพิ่มสินค้า</button>
    </form>
  );
}