import { useState } from "react";
import { InputNumber, Modal, message } from "antd";
import type { StoreMember } from "../member/memberData";
import { getRemaining, type OverdueRecord } from "./overdueData";
import "./Overdue.css";

interface OverdueProps {
  records: OverdueRecord[];
  members: StoreMember[];
  onPay: (record: OverdueRecord, amount: number) => void;
}

const baht = (value: number) => `฿${value.toLocaleString("th-TH")}`;

// เปิดมาที่เดือนล่าสุดที่ยังมียอดค้าง ถ้าไม่มีใครค้างให้ใช้เดือนล่าสุด
const defaultMonth = (records: OverdueRecord[]) => {
  const unpaid = records.filter((record) => getRemaining(record) > 0);
  return (unpaid.length > 0 ? unpaid : records).reduce(
    (latest, record) => (record.month > latest ? record.month : latest),
    "",
  );
};

export default function Overdue({ records, members, onPay }: OverdueProps) {
  const [month, setMonth] = useState(() => defaultMonth(records));
  const [selected, setSelected] = useState<OverdueRecord | null>(null);
  const [amount, setAmount] = useState<number | null>(null);

  const memberName = (record: OverdueRecord) =>
    members.find((member) => member.id === record.memberId)?.name ?? "ไม่พบสมาชิก";

  const monthRecords = records.filter((record) => record.month === month);
  const totalRemaining = monthRecords.reduce((sum, record) => sum + getRemaining(record), 0);
  const totalPaid = monthRecords.reduce((sum, record) => sum + record.paid, 0);

  const selectedRemaining = selected ? getRemaining(selected) : 0;
  const isAmountValid = amount !== null && amount > 0 && amount <= selectedRemaining;

  const openPayment = (record: OverdueRecord) => {
    setSelected(record);
    setAmount(getRemaining(record));
  };

  const confirmPayment = () => {
    if (!selected || amount === null || !isAmountValid) return;
    onPay(selected, amount);
    message.success(`รับชำระ ${baht(amount)} จาก ${memberName(selected)} แล้ว`);
    setSelected(null);
  };

  return (
    <div className="overdue">
      <div className="overdue__heading">
        <h1>ค้างชำระรายเดือน</h1>
        <input
          type="month"
          aria-label="เลือกเดือน"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
        />
      </div>

      <div className="overdue__summary">
        <div className="overdue__card overdue__card--unpaid">
          <p>รวมค้างชำระเดือนนี้</p>
          <strong>{baht(totalRemaining)}</strong>
        </div>
        <div className="overdue__card overdue__card--paid">
          <p>รวมชำระแล้ว</p>
          <strong>{baht(totalPaid)}</strong>
        </div>
      </div>

      <div className="overdue__table-box">
        <table>
          <thead>
            <tr>
              <th>สมาชิก</th>
              <th>ยอดซื้อรวม</th>
              <th>ชำระแล้ว</th>
              <th>ค้างชำระ</th>
              <th>จัดการ</th>
            </tr>
          </thead>
          <tbody>
            {monthRecords.map((record) => {
              const remaining = getRemaining(record);
              return (
                <tr key={record.id}>
                  <td>
                    <div className="overdue__member">{memberName(record)}</div>
                    <div className="overdue__items">{record.itemCount} รายการ</div>
                  </td>
                  <td className="overdue__total">{baht(record.total)}</td>
                  <td className="overdue__paid">{baht(record.paid)}</td>
                  <td className={remaining > 0 ? "overdue__owed" : "overdue__owed overdue__owed--clear"}>
                    {baht(remaining)}
                  </td>
                  <td>
                    {remaining > 0 ? (
                      <button type="button" className="overdue__pay" onClick={() => openPayment(record)}>
                        รับชำระ
                      </button>
                    ) : (
                      <span className="overdue__done">ชำระแล้ว</span>
                    )}
                  </td>
                </tr>
              );
            })}
            {monthRecords.length === 0 && (
              <tr>
                <td colSpan={5} className="overdue__empty">ไม่มีรายการในเดือนนี้</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal
        title="รับชำระเงิน"
        open={selected !== null}
        okText="ยืนยันรับชำระ"
        cancelText="ยกเลิก"
        okButtonProps={{ disabled: !isAmountValid }}
        onOk={confirmPayment}
        onCancel={() => setSelected(null)}
      >
        <p>{selected && memberName(selected)}</p>
        <p style={{ margin: "4px 0 16px" }}>ค้างชำระ {baht(selectedRemaining)}</p>
        <label htmlFor="overdue-amount">จำนวนเงินที่รับ (บาท)</label>
        <InputNumber
          id="overdue-amount"
          style={{ width: "100%", marginTop: 6 }}
          precision={2}
          value={amount}
          status={isAmountValid ? undefined : "error"}
          onChange={setAmount}
        />
        {!isAmountValid && (
          <p role="alert" style={{ color: "#dc2626", marginTop: 6 }}>
            กรอกจำนวนเงินมากกว่า 0 และไม่เกิน {baht(selectedRemaining)}
          </p>
        )}
      </Modal>
    </div>
  );
}
