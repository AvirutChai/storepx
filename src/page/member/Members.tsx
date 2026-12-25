import { useState, type Dispatch, type SetStateAction } from "react";
import { message } from "antd";
import { getRemaining, type OverdueRecord } from "../overdue/overdueData";
import MemberDialog, { type MemberFormValues } from "./MemberDialog";
import type { StoreMember } from "./memberData";
import "./Members.css";

interface MembersProps {
  members: StoreMember[];
  setMembers: Dispatch<SetStateAction<StoreMember[]>>;
  overdueRecords: OverdueRecord[];
}

const baht = (value: number) =>
  `฿${value.toLocaleString("th-TH", { maximumFractionDigits: 2 })}`;

export default function Members({ members, setMembers, overdueRecords }: MembersProps) {
  const [dialog, setDialog] = useState<{ member?: StoreMember } | null>(null);

  const getOwed = (memberId: number) =>
    overdueRecords
      .filter((record) => record.memberId === memberId)
      .reduce((sum, record) => sum + getRemaining(record), 0);

  const saveMember = (values: MemberFormValues) => {
    const editing = dialog?.member;
    if (editing) {
      setMembers((prev) =>
        prev.map((member) => (member.id === editing.id ? { ...member, ...values } : member))
      );
      message.success(`แก้ไข ${values.name} แล้ว`);
    } else {
      setMembers((prev) => [
        ...prev,
        { ...values, id: Math.max(0, ...prev.map((member) => member.id)) + 1 },
      ]);
      message.success(`เพิ่ม ${values.name} แล้ว`);
    }
    setDialog(null);
  };

  return (
    <div className="members">
      <div className="members__heading">
        <h1>สมาชิก ({members.length} คน)</h1>
        <button type="button" className="members__add" onClick={() => setDialog({})}>
          + เพิ่มสมาชิก
        </button>
      </div>

      <div className="members__grid">
        {members.map((member) => {
          const owed = getOwed(member.id);
          const isOverLimit = owed > member.creditLimit;
          const usedPercent = isOverLimit
            ? 100
            : member.creditLimit > 0
              ? (owed / member.creditLimit) * 100
              : 0;
          return (
            <section
              key={member.id}
              className={owed > 0 ? "members__card members__card--owed" : "members__card"}
            >
              <h2>{member.name}</h2>
              <p className="members__unit">{member.unit}</p>
              <div className="members__credit">
                <span>วงเงินเครดิต</span>
                <strong>{baht(member.creditLimit)}</strong>
              </div>
              <div
                className="members__bar"
                role="progressbar"
                aria-label={`วงเงินที่ใช้ของ ${member.name}`}
                aria-valuenow={Math.round(usedPercent)}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className={isOverLimit ? "members__used members__used--over" : "members__used"}
                  style={{ width: `${usedPercent}%` }}
                />
              </div>
              <div className="members__footer">
                <div>
                  <p className="members__label">ค้างชำระ{isOverLimit && " (เกินวงเงิน)"}</p>
                  <strong className="members__owed">{baht(owed)}</strong>
                </div>
                <button
                  type="button"
                  className="members__edit"
                  aria-label={`แก้ไข ${member.name}`}
                  onClick={() => setDialog({ member })}
                >
                  แก้ไข
                </button>
              </div>
            </section>
          );
        })}
      </div>

      {dialog && (
        <MemberDialog member={dialog.member} onSubmit={saveMember} onClose={() => setDialog(null)} />
      )}
    </div>
  );
}
